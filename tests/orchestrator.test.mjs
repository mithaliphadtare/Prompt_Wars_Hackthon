import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseTimeToMinutes,
  runDeterministicValidation,
} from '../server/validator.js';
import { orchestrateEventPlan, validateEventInput } from '../server/orchestrator.js';
import { JUDGE_SAMPLE_EVENT } from '../src/data/judgeSample.js';

function assertScheduleValidAndConflictFree(schedule) {
  assert.ok(Array.isArray(schedule) && schedule.length >= 3, 'Schedule must have >= 3 blocks');
  const parsed = schedule.map((b) => ({
    ...b,
    s: parseTimeToMinutes(b.startTime),
    e: parseTimeToMinutes(b.endTime),
  }));
  for (const b of parsed) {
    assert.notEqual(b.s, null, `Invalid startTime: ${b.startTime}`);
    assert.notEqual(b.e, null, `Invalid endTime: ${b.endTime}`);
    assert.ok(b.e > b.s, `Block "${b.activity}" ends before/at start: ${b.startTime} - ${b.endTime}`);
  }
  for (let i = 0; i < parsed.length; i++) {
    for (let j = i + 1; j < parsed.length; j++) {
      const a = parsed[i];
      const b = parsed[j];
      if (a.s < b.e && b.s < a.e) {
        const resB = new Set((b.resources || []).map((r) => r.toLowerCase()));
        const shared = (a.resources || []).filter((r) => resB.has(r.toLowerCase()));
        assert.equal(shared.length, 0, `Shared resource conflict: ${shared.join(', ')}`);
      }
    }
  }
}

test('validateEventInput rejects incomplete or invalid fields', () => {
  const res = validateEventInput({
    eventType: 'Custom Event',
    customEventName: '',
    eventDate: '',
    totalBudget: 200,
    guestCount: 0,
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.length >= 4);
});

test('parseTimeToMinutes parses 24h and 12h formats accurately', () => {
  assert.equal(parseTimeToMinutes('08:30'), 510);
  assert.equal(parseTimeToMinutes('18:45'), 1125);
  assert.equal(parseTimeToMinutes('09:15 PM'), 1275);
  assert.equal(parseTimeToMinutes('invalid'), null);
});

test('runDeterministicValidation detects budget overrun and schedule resource overlaps', () => {
  const eventInput = {
    eventType: 'Hackathon',
    eventDate: '2026-12-20',
    totalBudget: 50000,
    guestCount: 100,
    requirements: '',
  };

  const mastermind = {
    eventDurationWindow: { startTime: '09:00', endTime: '18:00' },
  };

  const badWorkhorse = {
    schedule: [
      {
        id: 'S1',
        activity: 'Check-in',
        startTime: '09:00',
        endTime: '10:00',
        responsible: 'Reg Team',
        resources: ['Main Auditorium'],
      },
      {
        id: 'S2',
        activity: 'Opening Keynote',
        startTime: '09:30',
        endTime: '10:30',
        responsible: 'MC',
        resources: ['Main Auditorium'],
      },
    ],
    budgetAllocation: {
      totalBudget: 50000,
      categories: [
        { category: 'Venue', amount: 30000 },
        { category: 'Food and refreshments', amount: 25000 },
      ],
    },
    checklist: [
      { id: 'C1', task: 'Task 1' },
      { id: 'C2', task: 'Task 2' },
    ],
  };

  const report = runDeterministicValidation(eventInput, mastermind, badWorkhorse);
  assert.equal(report.passed, false);
  assert.equal(report.budgetReport.plannedExpenditure, 55000);
  assert.equal(report.budgetReport.remainingBudget, -5000);
  assert.ok(report.issues.some((i) => i.category === 'budget'));
  assert.ok(report.issues.some((i) => i.category === 'resources'));
  assert.ok(report.issues.some((i) => i.category === 'completeness'));
});

test('Scenario 1: College Technical Fest with INR 2,00,000 budget executes with correction loop', async () => {
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const events = [];
  const result = await orchestrateEventPlan(
    {
      eventType: 'College Fest',
      eventDate: '2026-12-26',
      totalBudget: 200000,
      guestCount: 320,
      requirements: 'Parallel tech expo and cultural stage with crowd safety.',
    },
    (e) => events.push(e)
  );
  if (prev) process.env.GEMINI_API_KEY = prev;

  assert.equal(result.mode, 'demo');
  assert.ok(result.workhorse.budgetAllocation.plannedExpenditure <= 200000);
  assert.equal(result.workhorse.budgetAllocation.categories.length, 7);
  assertScheduleValidAndConflictFree(result.workhorse.schedule);
  assert.ok(result.workhorse.checklist.length >= 8);
  assert.ok(result.correctionHistory.length >= 1);
  assert.notEqual(result.validation.validationStatus, 'NEEDS_REVISION');
  assert.ok(result.validation.warnings.some((w) => w.message.includes('320 guests')));
});

test('Scenario 2: Small Workshop with INR 15,000 budget stays under ceiling', async () => {
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const result = await orchestrateEventPlan({
    eventType: 'Technical Workshop',
    eventDate: '2026-12-21',
    totalBudget: 15000,
    guestCount: 40,
    requirements: 'Hands-on React workshop with projector and snacks.',
  });
  if (prev) process.env.GEMINI_API_KEY = prev;

  assert.equal(result.mode, 'demo');
  assert.ok(result.workhorse.budgetAllocation.plannedExpenditure <= 15000);
  assertScheduleValidAndConflictFree(result.workhorse.schedule);
  assert.notEqual(result.validation.validationStatus, 'NEEDS_REVISION');
});

test('Scenario 3: Corporate Networking Event with large guest count (400 guests)', async () => {
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const result = await orchestrateEventPlan({
    eventType: 'Custom Event',
    customEventName: 'Corporate Networking Mixer',
    eventDate: '2026-12-28',
    totalBudget: 350000,
    guestCount: 400,
    requirements: 'Executive keynote, partner booths, and high-tea networking.',
  });
  if (prev) process.env.GEMINI_API_KEY = prev;

  assert.equal(result.mode, 'demo');
  assert.ok(result.mastermind.eventName.includes('Corporate Networking Mixer'));
  assert.ok(result.workhorse.budgetAllocation.plannedExpenditure <= 350000);
  assertScheduleValidAndConflictFree(result.workhorse.schedule);
  assert.ok(result.validation.warnings.some((w) => w.message.includes('400 guests')));
});

test('Scenario 4: Very tight 3-hour schedule adapts window and catches initial conflict', async () => {
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const result = await orchestrateEventPlan({
    eventType: 'Conference',
    eventDate: '2026-12-29',
    totalBudget: 80000,
    guestCount: 100,
    requirements: 'Tight 3-hour compact evening showcase with zero buffer overrun.',
  });
  if (prev) process.env.GEMINI_API_KEY = prev;

  assert.equal(result.mode, 'demo');
  assert.equal(result.mastermind.eventDurationWindow.totalHours, 3.5);
  assertScheduleValidAndConflictFree(result.workhorse.schedule);
  assert.ok(result.correctionHistory.length >= 1);
  assert.notEqual(result.validation.validationStatus, 'NEEDS_REVISION');
});

test('Scenario 5: Insufficient budget (INR 5,000 for 200 guests) flags honest unresolved issue and halts at max 2 loops', async () => {
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const result = await orchestrateEventPlan({
    eventType: 'College Fest',
    eventDate: '2026-12-30',
    totalBudget: 5000,
    guestCount: 200,
    requirements: 'Full catering, stage, and lighting.',
  });
  if (prev) process.env.GEMINI_API_KEY = prev;

  assert.equal(result.mode, 'demo');
  assert.ok(result.workhorse.budgetAllocation.plannedExpenditure <= 5000);
  assert.equal(result.correctionHistory.length, 3, 'Initial attempt + 2 correction attempts = 3 recorded rejections');
  assert.equal(result.validation.validationStatus, 'NEEDS_REVISION');
  assert.ok(result.validation.issues.some((i) => i.category === 'capacity'));
});

test('Judge Sample Event is internally consistent and passes deterministic validator', () => {
  const det = runDeterministicValidation(
    JUDGE_SAMPLE_EVENT.eventInput,
    JUDGE_SAMPLE_EVENT.mastermind,
    JUDGE_SAMPLE_EVENT.workhorse
  );
  assert.equal(det.passed, true);
  assert.equal(
    det.budgetReport.plannedExpenditure,
    JUDGE_SAMPLE_EVENT.workhorse.budgetAllocation.plannedExpenditure
  );
  assert.equal(
    det.budgetReport.remainingBudget,
    JUDGE_SAMPLE_EVENT.workhorse.budgetAllocation.remainingBudget
  );
  assert.equal(JUDGE_SAMPLE_EVENT.isJudgeSample, true);
});

test('Live Gemini path uses header auth, parses JSON, and handles HTTP 401 securely without leaking key', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  const originalFetch = globalThis.fetch;
  process.env.GEMINI_API_KEY = 'secret-test-key-should-not-leak';

  let capturedUrl = '';
  let capturedHeaders = {};
  globalThis.fetch = async (url, opts) => {
    capturedUrl = String(url);
    capturedHeaders = opts?.headers || {};
    return new Response(JSON.stringify({ error: { message: 'API key not valid' } }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  try {
    await assert.rejects(
      () =>
        orchestrateEventPlan({
          eventType: 'Hackathon',
          eventDate: '2026-12-22',
          totalBudget: 50000,
          guestCount: 50,
          requirements: '',
        }),
      (err) => {
        assert.ok(err.message.includes('authentication failed (401)'));
        assert.equal(err.message.includes('secret-test-key-should-not-leak'), false);
        return true;
      }
    );
    assert.equal(capturedUrl.includes('secret-test-key-should-not-leak'), false);
    assert.equal(capturedHeaders['x-goog-api-key'], 'secret-test-key-should-not-leak');
  } finally {
    globalThis.fetch = originalFetch;
    if (prevKey) process.env.GEMINI_API_KEY = prevKey;
    else delete process.env.GEMINI_API_KEY;
  }
});

test('Live Gemini sequential flow parses fenced JSON and executes Workhorse correction loop', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  const originalFetch = globalThis.fetch;
  process.env.GEMINI_API_KEY = 'mock-live-gemini-key';

  let callIndex = 0;
  const geminiResponses = [
    // 1. Mastermind
    {
      eventName: 'Live Summit 2026',
      eventObjective: 'Run a smooth 1-day conference.',
      targetAudience: 'Developers',
      executionStrategy: 'Phased execution.',
      eventDurationWindow: { startTime: '09:00', endTime: '17:00', totalHours: 8 },
      taskBreakdown: [{ id: 'T1', title: 'Book hall', phase: 'Pre-Event', priority: 'Critical', estimatedDurationMinutes: 60, dependencies: [], requiredResources: ['Ops'], rationale: 'Base' }],
      criticalPath: ['T1'],
      keyMilestones: ['Hall booked'],
    },
    // 2. Workhorse Attempt 1 (over budget 60k > 50k)
    {
      executionSummary: 'Draft 1',
      schedule: [
        { id: 'S1', activity: 'Check-in', startTime: '09:00', endTime: '10:00', description: 'Reg', responsible: 'Reg Lead', resources: ['Lobby'], dependencies: ['T1'] },
        { id: 'S2', activity: 'Keynote', startTime: '10:00', endTime: '12:00', description: 'Talk', responsible: 'MC', resources: ['Main Hall'], dependencies: ['T1'] },
        { id: 'S3', activity: 'Wrap', startTime: '12:00', endTime: '13:00', description: 'End', responsible: 'Ops Lead', resources: ['Main Hall'], dependencies: ['T1'] },
      ],
      budgetAllocation: {
        currency: 'INR',
        totalBudget: 50000,
        categories: [
          { category: 'Venue', amount: 30000, rationale: 'Hall' },
          { category: 'Food and refreshments', amount: 30000, rationale: 'Meals' },
        ],
      },
      checklist: [
        { id: 'C1', task: 'Book hall', priority: 'Critical', responsible: 'Ops', deadline: 'T-7d', category: 'Venue' },
        { id: 'C2', task: 'AV check', priority: 'High', responsible: 'Tech', deadline: 'T-1d', category: 'Technical' },
        { id: 'C3', task: 'Catering', priority: 'High', responsible: 'Food', deadline: 'T-3d', category: 'Catering' },
        { id: 'C4', task: 'Badges', priority: 'Medium', responsible: 'Ops', deadline: 'T-2d', category: 'Logistics' },
        { id: 'C5', task: 'Safety', priority: 'High', responsible: 'Safety', deadline: 'T-1d', category: 'Safety' },
      ],
    },
    // 3. Devil's Advocate Attempt 1
    {
      validationStatus: 'NEEDS_REVISION',
      issues: [{ severity: 'critical', category: 'budget', message: 'Budget exceeds 50000', affectedItem: 'budgetAllocation' }],
      warnings: [],
      suggestedCorrections: ['Reduce catering to 15000'],
      finalVerdict: 'Over budget by 10000',
    },
    // 4. Workhorse Attempt 2 (fixed budget 45k <= 50k)
    {
      executionSummary: 'Revised plan under budget',
      schedule: [
        { id: 'S1', activity: 'Check-in', startTime: '09:00', endTime: '10:00', description: 'Reg', responsible: 'Reg Lead', resources: ['Lobby'], dependencies: ['T1'] },
        { id: 'S2', activity: 'Keynote', startTime: '10:00', endTime: '12:00', description: 'Talk', responsible: 'MC', resources: ['Main Hall'], dependencies: ['T1'] },
        { id: 'S3', activity: 'Wrap', startTime: '12:00', endTime: '13:00', description: 'End', responsible: 'Ops Lead', resources: ['Main Hall'], dependencies: ['T1'] },
      ],
      budgetAllocation: {
        currency: 'INR',
        totalBudget: 50000,
        categories: [
          { category: 'Venue', amount: 25000, rationale: 'Hall' },
          { category: 'Food and refreshments', amount: 15000, rationale: 'Lunch' },
          { category: 'Miscellaneous', amount: 5000, rationale: 'Buffer' },
        ],
      },
      checklist: [
        { id: 'C1', task: 'Book hall', priority: 'Critical', responsible: 'Ops', deadline: 'T-7d', category: 'Venue' },
        { id: 'C2', task: 'AV check', priority: 'High', responsible: 'Tech', deadline: 'T-1d', category: 'Technical' },
        { id: 'C3', task: 'Catering', priority: 'High', responsible: 'Food', deadline: 'T-3d', category: 'Catering' },
        { id: 'C4', task: 'Badges', priority: 'Medium', responsible: 'Ops', deadline: 'T-2d', category: 'Logistics' },
        { id: 'C5', task: 'Safety', priority: 'High', responsible: 'Safety', deadline: 'T-1d', category: 'Safety' },
      ],
    },
    // 5. Devil's Advocate Attempt 2
    {
      validationStatus: 'PASSED',
      issues: [],
      warnings: [{ category: 'vendor', message: 'Confirm AV arrival 60m prior' }],
      suggestedCorrections: [],
      finalVerdict: 'Plan verified.',
    },
  ];

  globalThis.fetch = async () => {
    const obj = geminiResponses[callIndex++];
    const wrapped = callIndex === 1 ? `\`\`\`json\n${JSON.stringify(obj)}\n\`\`\`` : JSON.stringify(obj);
    return new Response(
      JSON.stringify({ candidates: [{ content: { parts: [{ text: wrapped }] } }] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    const result = await orchestrateEventPlan({
      eventType: 'Conference',
      eventDate: '2026-12-22',
      totalBudget: 50000,
      guestCount: 50,
      requirements: '',
    });
    assert.equal(result.mode, 'live');
    assert.equal(callIndex, 5);
    assert.equal(result.correctionHistory.length, 1);
    assert.equal(result.workhorse.budgetAllocation.plannedExpenditure, 45000);
    assert.equal(result.workhorse.budgetAllocation.remainingBudget, 5000);
    assert.equal(result.validation.validationStatus, 'PASSED_WITH_WARNINGS');
  } finally {
    globalThis.fetch = originalFetch;
    if (prevKey) process.env.GEMINI_API_KEY = prevKey;
    else delete process.env.GEMINI_API_KEY;
  }
});
