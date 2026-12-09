import {
  MASTERMIND_SYSTEM_PROMPT,
  WORKHORSE_SYSTEM_PROMPT,
  DEVILS_ADVOCATE_SYSTEM_PROMPT,
} from './prompts.js';
import { runDeterministicValidation } from './validator.js';
import {
  generateDemoMastermind,
  generateDemoWorkhorse,
  generateDemoDevilsAdvocate,
} from './demoGenerator.js';

const MAX_CORRECTION_ATTEMPTS = 2;

/**
 * Validate incoming user payload before starting the multi-agent pipeline.
 */
export function validateEventInput(body) {
  const errors = [];
  const eventType = String(body?.eventType || '').trim();
  const customEventName = String(body?.customEventName || '').trim();
  const eventDate = String(body?.eventDate || '').trim();
  const totalBudget = Number(body?.totalBudget);
  const guestCount = Number(body?.guestCount);
  const requirements = String(body?.requirements || '').trim();

  if (!eventType) errors.push('Event type is required.');
  if (eventType === 'Custom Event' && !customEventName) {
    errors.push('Please specify a name for your Custom Event.');
  }
  if (!eventDate || Number.isNaN(Date.parse(eventDate))) {
    errors.push('A valid event date is required.');
  }
  if (!Number.isFinite(totalBudget) || totalBudget < 500) {
    errors.push('Total budget must be at least INR 500.');
  }
  if (!Number.isFinite(guestCount) || guestCount < 1 || !Number.isInteger(guestCount)) {
    errors.push('Number of guests must be a whole number of at least 1.');
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized: {
      eventType,
      customEventName,
      eventDate,
      totalBudget: Math.round(totalBudget),
      guestCount: Math.round(guestCount),
      requirements,
      forceDemo: Boolean(body?.forceDemo),
    },
  };
}

/**
 * Safely parse JSON returned by an LLM (handles markdown fences or surrounding prose).
 */
function parseStructuredJson(rawText, agentName) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error(`${agentName} returned an empty response.`);
  }
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const candidate = cleaned.slice(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(candidate);
      } catch (innerErr) {
        throw new Error(`${agentName} returned malformed JSON: ${innerErr.message}`);
      }
    }
    throw new Error(`${agentName} response did not contain valid JSON.`);
  }
}

const GEMINI_TIMEOUT_MS = 25000;

/**
 * Invoke Gemini API server-side with structured JSON response mode,
 * header-based authentication, request timeout, and rate-limit/JSON retries.
 */
async function callGeminiAgent({ apiKey, model, systemPrompt, userPrompt, agentName }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const payload = {
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      responseMimeType: 'application/json',
    },
  };

  let lastError;
  for (let tryCount = 0; tryCount < 3; tryCount++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch (fetchErr) {
      clearTimeout(timeoutId);
      if (fetchErr?.name === 'AbortError') {
        lastError = new Error(
          `${agentName} timed out after ${Math.round(GEMINI_TIMEOUT_MS / 1000)}s waiting for Gemini API.`
        );
        if (tryCount < 1) {
          await delay(800);
          continue;
        }
        throw lastError;
      }
      throw new Error(`${agentName} network error contacting Gemini API: ${fetchErr.message}`);
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      let parsedMsg = `Gemini API HTTP ${response.status}`;
      try {
        const errJson = JSON.parse(errBody);
        if (errJson?.error?.message) parsedMsg = errJson.error.message;
      } catch {
        // Keep status message
      }

      if (response.status === 401 || response.status === 403) {
        throw new Error(
          `${agentName} authentication failed (${response.status}): verify GEMINI_API_KEY permissions on the server.`
        );
      }

      if ((response.status === 429 || response.status >= 500) && tryCount < 2) {
        const backoffMs = 1000 * (tryCount + 1);
        await delay(backoffMs);
        lastError = new Error(`${agentName} Gemini error (${response.status}): ${parsedMsg}`);
        continue;
      }

      if (response.status === 429) {
        throw new Error(
          `${agentName} hit Gemini API rate limits (429). Please wait a moment and retry.`
        );
      }

      throw new Error(`${agentName} Gemini error: ${parsedMsg}`);
    }

    const json = await response.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    try {
      return parseStructuredJson(text, agentName);
    } catch (parseErr) {
      lastError = parseErr;
      if (tryCount < 2) {
        payload.contents.push({
          role: 'user',
          parts: [{ text: 'Your previous response was invalid JSON. Output ONLY strict valid JSON.' }],
        });
      }
    }
  }

  throw lastError || new Error(`${agentName} failed to produce structured JSON.`);
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Execute the full sequential 3-agent orchestration pipeline:
 * Mastermind -> Workhorse -> Devil's Advocate -> (Up to 2 correction loops) -> Final Output
 *
 * Emits real backend execution events via `onEvent(evt)` so the UI reflects genuine
 * backend state transitions without fake progress percentages.
 */
export async function orchestrateEventPlan(rawInput, onEvent = () => {}) {
  const validation = validateEventInput(rawInput);
  if (!validation.valid) {
    const err = new Error(validation.errors.join(' '));
    err.statusCode = 400;
    throw err;
  }

  const eventInput = validation.sanitized;
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
  const isDemoMode = !apiKey || eventInput.forceDemo;
  const mode = isDemoMode ? 'demo' : 'live';
  const demoReason = !apiKey
    ? 'GEMINI_API_KEY is not configured on the server; executing transparently in Demo Mode.'
    : eventInput.forceDemo
      ? 'Demo Mode requested.'
      : null;

  const activityLogs = [];
  const emit = (evt) => {
    const enriched = {
      ...evt,
      timestamp: new Date().toISOString(),
    };
    if (enriched.log) {
      activityLogs.push({
        agent: enriched.agent || 'system',
        status: enriched.status || 'info',
        message: enriched.log,
        attempt: enriched.attempt || 1,
        timestamp: enriched.timestamp,
      });
    }
    onEvent(enriched);
  };

  emit({
    type: 'pipeline_started',
    mode,
    demoReason,
    log: isDemoMode
      ? 'Pipeline initialized in Demo Mode (GEMINI_API_KEY not detected).'
      : `Pipeline initialized with live Gemini model (${model}).`,
  });

  // =========================================================================
  // STEP 1: MASTERMIND (Strategic Planner)
  // =========================================================================
  emit({
    type: 'agent_status',
    agent: 'mastermind',
    status: 'processing',
    attempt: 1,
    log: `Mastermind analyzing ${eventInput.eventType} for ${eventInput.guestCount} guests (Budget: INR ${eventInput.totalBudget.toLocaleString('en-IN')}).`,
  });

  let mastermind;
  if (isDemoMode) {
    await delay(550);
    mastermind = generateDemoMastermind(eventInput);
  } else {
    const mastermindPrompt = `Plan the strategic blueprint for this event:
- Event Type: ${eventInput.eventType}${eventInput.customEventName ? ` (${eventInput.customEventName})` : ''}
- Event Date: ${eventInput.eventDate}
- Total Budget: INR ${eventInput.totalBudget}
- Number of Guests: ${eventInput.guestCount}
- Additional Requirements: ${eventInput.requirements || 'None specified'}`;

    mastermind = await callGeminiAgent({
      apiKey,
      model,
      systemPrompt: MASTERMIND_SYSTEM_PROMPT,
      userPrompt: mastermindPrompt,
      agentName: 'Mastermind',
    });
  }

  emit({
    type: 'agent_status',
    agent: 'mastermind',
    status: 'completed',
    attempt: 1,
    log: `Mastermind produced "${mastermind.eventName}" with ${mastermind.taskBreakdown?.length || 0} strategic tasks and critical path.`,
    summary: {
      eventName: mastermind.eventName,
      taskCount: mastermind.taskBreakdown?.length || 0,
    },
  });

  // =========================================================================
  // STEP 2 & STEP 3: WORKHORSE <-> DEVIL'S ADVOCATE (Max 2 correction attempts)
  // =========================================================================
  let workhorse = null;
  let devilsAdvocate = null;
  let deterministicReport = null;
  const correctionHistory = [];
  let feedbackForRevision = null;

  // In Demo Mode, trigger a realistic Catch -> Correction loop on attempt 1 when
  // requirements mention multi-track / tight / conflict / strict or for flagship event types
  const reqLower = eventInput.requirements.toLowerCase();
  const shouldSimulateCatchInDemo =
    isDemoMode &&
    (reqLower.includes('strict') ||
      reqLower.includes('parallel') ||
      reqLower.includes('tight') ||
      reqLower.includes('conflict') ||
      eventInput.eventType === 'Hackathon' ||
      eventInput.eventType === 'College Fest');

  for (let attempt = 1; attempt <= MAX_CORRECTION_ATTEMPTS + 1; attempt++) {
    const isRevision = attempt > 1;

    emit({
      type: 'agent_status',
      agent: 'workhorse',
      status: isRevision ? 'revising' : 'processing',
      attempt,
      log: isRevision
        ? `Workhorse revising schedule and budget (Correction Attempt ${attempt - 1}/${MAX_CORRECTION_ATTEMPTS}) based on Devil's Advocate feedback.`
        : `Workhorse building timed schedule, 7-category INR budget, and operational checklist from Mastermind blueprint.`,
    });

    if (isDemoMode) {
      await delay(650);
      workhorse = generateDemoWorkhorse(eventInput, attempt, shouldSimulateCatchInDemo);
    } else {
      const workhorsePrompt = `User Event Details:
${JSON.stringify(eventInput, null, 2)}

Mastermind Strategic Blueprint:
${JSON.stringify(mastermind, null, 2)}
${
  feedbackForRevision
    ? `\nCRITICAL REVISION REQUIRED (Correction Attempt ${attempt - 1}):
Devil's Advocate & Deterministic Validator rejected your previous output with these issues:
${JSON.stringify(feedbackForRevision, null, 2)}
Fix EVERY listed issue. Ensure budget categories sum to <= ${eventInput.totalBudget} INR and zero schedule blocks overlap on shared resources or owners.`
    : ''
}`;

      workhorse = await callGeminiAgent({
        apiKey,
        model,
        systemPrompt: WORKHORSE_SYSTEM_PROMPT,
        userPrompt: workhorsePrompt,
        agentName: 'Workhorse',
      });
    }

    // Run deterministic JS validation immediately after Workhorse
    deterministicReport = runDeterministicValidation(eventInput, mastermind, workhorse);

    emit({
      type: 'agent_status',
      agent: 'workhorse',
      status: 'completed',
      attempt,
      log: `Workhorse generated ${workhorse.schedule?.length || 0} schedule blocks, INR ${deterministicReport.budgetReport.plannedExpenditure.toLocaleString('en-IN')} budget plan, and ${workhorse.checklist?.length || 0} checklist tasks.`,
    });

    // STEP 3: DEVIL'S ADVOCATE
    emit({
      type: 'agent_status',
      agent: 'devils_advocate',
      status: 'processing',
      attempt,
      log: `Devil's Advocate auditing budget arithmetic, resource overlaps, timeline realism, and task completeness (Pass ${attempt}).`,
    });

    if (isDemoMode) {
      await delay(550);
      devilsAdvocate = generateDemoDevilsAdvocate(eventInput, deterministicReport, attempt);
    } else {
      const daPrompt = `Audit this event plan critically.

Original User Requirements:
${JSON.stringify(eventInput, null, 2)}

Mastermind Output:
${JSON.stringify(mastermind, null, 2)}

Workhorse Output:
${JSON.stringify(workhorse, null, 2)}

Deterministic JS Pre-Check Report (100% authoritative for math & overlaps):
${JSON.stringify(
  {
    passedDeterministicChecks: deterministicReport.passed,
    plannedExpenditure: deterministicReport.budgetReport.plannedExpenditure,
    totalBudget: eventInput.totalBudget,
    remainingBudget: deterministicReport.budgetReport.remainingBudget,
    deterministicIssues: deterministicReport.issues,
    deterministicWarnings: deterministicReport.warnings,
  },
  null,
  2
)}`;

      devilsAdvocate = await callGeminiAgent({
        apiKey,
        model,
        systemPrompt: DEVILS_ADVOCATE_SYSTEM_PROMPT,
        userPrompt: daPrompt,
        agentName: "Devil's Advocate",
      });
    }

    // Merge deterministic issues so AI can never mask an arithmetic or overlap bug
    const mergedIssues = mergeIssues(deterministicReport.issues, devilsAdvocate.issues || []);
    const mergedWarnings = mergeWarnings(deterministicReport.warnings, devilsAdvocate.warnings || []);

    const needsRevision =
      !deterministicReport.passed ||
      devilsAdvocate.validationStatus === 'NEEDS_REVISION' ||
      mergedIssues.some((i) => i.severity === 'critical');

    const normalizedValidation = {
      validationStatus: needsRevision
        ? 'NEEDS_REVISION'
        : mergedWarnings.length > 0
          ? 'PASSED_WITH_WARNINGS'
          : 'PASSED',
      issues: mergedIssues,
      warnings: mergedWarnings,
      suggestedCorrections: devilsAdvocate.suggestedCorrections || [],
      finalVerdict: devilsAdvocate.finalVerdict || 'Validation completed.',
    };

    devilsAdvocate = normalizedValidation;

    if (!needsRevision) {
      emit({
        type: 'agent_status',
        agent: 'devils_advocate',
        status: 'completed',
        attempt,
        log: `Devil's Advocate verdict: ${normalizedValidation.validationStatus}. ${normalizedValidation.finalVerdict}`,
      });
      break;
    }

    // Validation failed!
    correctionHistory.push({
      attempt,
      issues: mergedIssues,
      suggestedCorrections: normalizedValidation.suggestedCorrections,
      verdict: normalizedValidation.finalVerdict,
    });

    if (attempt <= MAX_CORRECTION_ATTEMPTS) {
      emit({
        type: 'correction_loop',
        agent: 'devils_advocate',
        status: 'needs_revision',
        attempt,
        issues: mergedIssues,
        log: `Devil's Advocate flagged ${mergedIssues.length} blocking issue(s). Returning work to Workhorse for correction (${attempt}/${MAX_CORRECTION_ATTEMPTS}).`,
      });
      feedbackForRevision = {
        issues: mergedIssues,
        suggestedCorrections: normalizedValidation.suggestedCorrections,
      };
    } else {
      emit({
        type: 'agent_status',
        agent: 'devils_advocate',
        status: 'completed',
        attempt,
        log: `Max correction attempts (${MAX_CORRECTION_ATTEMPTS}) reached. Reporting ${mergedIssues.length} unresolved issue(s) transparently.`,
      });
    }
  }

  // Build final normalized result using deterministic budget calculations
  const finalResult = {
    mode,
    demoReason,
    eventInput,
    mastermind,
    workhorse: {
      ...workhorse,
      budgetAllocation: {
        currency: 'INR',
        totalBudget: eventInput.totalBudget,
        plannedExpenditure: deterministicReport.budgetReport.plannedExpenditure,
        remainingBudget: deterministicReport.budgetReport.remainingBudget,
        utilizationPercent: deterministicReport.budgetReport.utilizationPercent,
        categories: deterministicReport.budgetReport.categories,
      },
    },
    validation: devilsAdvocate,
    deterministicReport: {
      passed: deterministicReport.passed,
      conflicts: deterministicReport.scheduleReport.conflicts,
      perGuestFood: deterministicReport.completenessReport.perGuestFood,
    },
    correctionHistory,
    activityLogs,
    generatedAt: new Date().toISOString(),
  };

  emit({
    type: 'pipeline_completed',
    result: finalResult,
    log: 'All three agents finished execution. Event dashboard is ready.',
  });

  return finalResult;
}

function mergeIssues(detIssues, aiIssues) {
  const seen = new Set();
  const out = [];
  for (const issue of [...detIssues, ...aiIssues]) {
    if (!issue?.message) continue;
    const key = issue.message.toLowerCase().slice(0, 60);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      severity: issue.severity || 'medium',
      category: issue.category || 'operational',
      message: issue.message,
      affectedItem: issue.affectedItem || 'General',
    });
  }
  return out;
}

function mergeWarnings(detWarnings, aiWarnings) {
  const seen = new Set();
  const out = [];
  for (const w of [...detWarnings, ...aiWarnings]) {
    if (!w?.message) continue;
    const key = w.message.toLowerCase().slice(0, 60);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      category: w.category || 'operational',
      message: w.message,
    });
  }
  return out;
}
