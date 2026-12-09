import { BUDGET_CATEGORIES } from './prompts.js';

/**
 * Parse "HH:MM" (or "HH:MM AM/PM") into minutes from midnight.
 * Returns null if invalid.
 */
export function parseTimeToMinutes(timeStr) {
  if (typeof timeStr !== 'string') return null;
  const trimmed = timeStr.trim();

  // 24-hour HH:MM
  const match24 = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    const hours = Number(match24[1]);
    const mins = Number(match24[2]);
    if (hours >= 0 && hours <= 23 && mins >= 0 && mins <= 59) {
      return hours * 60 + mins;
    }
    return null;
  }

  // 12-hour HH:MM AM/PM
  const match12 = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (match12) {
    let hours = Number(match12[1]);
    const mins = Number(match12[2]);
    const period = match12[3].toUpperCase();
    if (hours < 1 || hours > 12 || mins < 0 || mins > 59) return null;
    if (period === 'AM' && hours === 12) hours = 0;
    if (period === 'PM' && hours !== 12) hours += 12;
    return hours * 60 + mins;
  }

  return null;
}

/**
 * Normalize Workhorse's budget allocation so every standard category exists
 * with clean non-negative integer INR amounts, while preserving raw totals
 * before normalization for truthful validation.
 */
export function analyzeBudget(workhorse, expectedTotalBudget) {
  const rawCategories = Array.isArray(workhorse?.budgetAllocation?.categories)
    ? workhorse.budgetAllocation.categories
    : [];

  const issues = [];
  const normalizedMap = new Map();

  for (const cat of BUDGET_CATEGORIES) {
    normalizedMap.set(cat, { category: cat, amount: 0, rationale: 'Allocated per event plan' });
  }

  let rawSum = 0;
  for (const item of rawCategories) {
    const name = String(item?.category || '').trim();
    const numericAmount = Number(item?.amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 0) {
      issues.push({
        severity: 'critical',
        category: 'budget',
        message: `Invalid negative or non-numeric amount for "${name || 'Unknown'}" category.`,
        affectedItem: name || 'Budget',
      });
      continue;
    }
    const rounded = Math.round(numericAmount);
    rawSum += rounded;

    // Match canonical category case-insensitively or fallback to Miscellaneous
    const matchedKey =
      BUDGET_CATEGORIES.find((c) => c.toLowerCase() === name.toLowerCase()) || 'Miscellaneous';
    const existing = normalizedMap.get(matchedKey);
    existing.amount += rounded;
    if (item?.rationale) {
      existing.rationale =
        existing.rationale === 'Allocated per event plan'
          ? String(item.rationale)
          : `${existing.rationale}; ${item.rationale}`;
    }
  }

  const categories = BUDGET_CATEGORIES.map((c) => normalizedMap.get(c));
  const plannedExpenditure = categories.reduce((sum, item) => sum + item.amount, 0);
  const remainingBudget = expectedTotalBudget - plannedExpenditure;
  const utilizationPercent =
    expectedTotalBudget > 0
      ? Math.round((plannedExpenditure / expectedTotalBudget) * 1000) / 10
      : 0;

  if (plannedExpenditure > expectedTotalBudget) {
    const overrun = plannedExpenditure - expectedTotalBudget;
    issues.push({
      severity: 'critical',
      category: 'budget',
      message: `Total planned expenditure (INR ${plannedExpenditure.toLocaleString('en-IN')}) exceeds available budget (INR ${expectedTotalBudget.toLocaleString('en-IN')}) by INR ${overrun.toLocaleString('en-IN')}.`,
      affectedItem: 'budgetAllocation',
    });
  }

  if (plannedExpenditure === 0 && expectedTotalBudget > 0) {
    issues.push({
      severity: 'critical',
      category: 'budget',
      message: 'Budget allocation totals INR 0; no expenses were allocated.',
      affectedItem: 'budgetAllocation',
    });
  }

  return {
    categories,
    rawSum,
    plannedExpenditure,
    remainingBudget,
    utilizationPercent,
    issues,
  };
}

/**
 * Deterministic schedule validation:
 * - Validates start/end time formatting and ordering (start < end)
 * - Detects overlapping schedule blocks that share exclusive resources or owner
 * - Verifies activities fit within Mastermind's event duration window (with 30m tolerance)
 */
export function analyzeSchedule(workhorse, mastermind) {
  const schedule = Array.isArray(workhorse?.schedule) ? workhorse.schedule : [];
  const issues = [];
  const warnings = [];

  if (schedule.length === 0) {
    issues.push({
      severity: 'critical',
      category: 'schedule',
      message: 'Schedule is empty. At least 3 timed event blocks are required.',
      affectedItem: 'schedule',
    });
    return { parsedBlocks: [], conflicts: [], issues, warnings };
  }

  const parsedBlocks = schedule.map((item, idx) => {
    const startMin = parseTimeToMinutes(item?.startTime);
    const endMin = parseTimeToMinutes(item?.endTime);
    return {
      ...item,
      id: item?.id || `S${idx + 1}`,
      startMin,
      endMin,
      resources: Array.isArray(item?.resources)
        ? item.resources.map((r) => String(r).trim()).filter(Boolean)
        : [],
      responsibleNorm: String(item?.responsible || '').trim().toLowerCase(),
    };
  });

  // Check individual block validity
  for (const block of parsedBlocks) {
    if (block.startMin === null || block.endMin === null) {
      issues.push({
        severity: 'high',
        category: 'schedule',
        message: `Activity "${block.activity}" has invalid time format (${block.startTime} - ${block.endTime}). Expected HH:MM.`,
        affectedItem: block.id,
      });
      continue;
    }

    if (block.endMin <= block.startMin) {
      issues.push({
        severity: 'critical',
        category: 'schedule',
        message: `Activity "${block.activity}" ends (${block.endTime}) before or at its start time (${block.startTime}).`,
        affectedItem: block.id,
      });
    }
  }

  // Check window bounds if provided by Mastermind
  const windowStart = parseTimeToMinutes(mastermind?.eventDurationWindow?.startTime);
  const windowEnd = parseTimeToMinutes(mastermind?.eventDurationWindow?.endTime);
  if (windowStart !== null && windowEnd !== null && windowEnd > windowStart) {
    for (const block of parsedBlocks) {
      if (block.startMin !== null && block.endMin !== null) {
        if (block.startMin < windowStart - 60 || block.endMin > windowEnd + 60) {
          warnings.push({
            category: 'operational',
            message: `"${block.activity}" (${block.startTime}–${block.endTime}) extends more than 60 mins outside Mastermind's target window (${mastermind.eventDurationWindow.startTime}–${mastermind.eventDurationWindow.endTime}).`,
          });
        }
      }
    }
  }

  // Pairwise overlap & resource conflict detection
  const conflicts = [];
  for (let i = 0; i < parsedBlocks.length; i++) {
    for (let j = i + 1; j < parsedBlocks.length; j++) {
      const a = parsedBlocks[i];
      const b = parsedBlocks[j];
      if (a.startMin === null || a.endMin === null || b.startMin === null || b.endMin === null) {
        continue;
      }
      if (a.endMin <= a.startMin || b.endMin <= b.startMin) continue;

      const overlaps = a.startMin < b.endMin && b.startMin < a.endMin;
      if (!overlaps) continue;

      const resourcesB = new Set(b.resources.map((r) => r.toLowerCase()));
      const sharedResources = a.resources.filter((r) => resourcesB.has(r.toLowerCase()));

      if (sharedResources.length > 0) {
        const conflictMsg = `Schedule conflict between "${a.activity}" (${a.startTime}–${a.endTime}) and "${b.activity}" (${b.startTime}–${b.endTime}) on shared resource(s): ${sharedResources.join(', ')}.`;
        conflicts.push({ a: a.id, b: b.id, sharedResources, message: conflictMsg });
        issues.push({
          severity: 'critical',
          category: 'resources',
          message: conflictMsg,
          affectedItem: `${a.id}, ${b.id}`,
        });
      } else if (
        a.responsibleNorm &&
        b.responsibleNorm &&
        a.responsibleNorm === b.responsibleNorm &&
        !a.responsibleNorm.includes('all') &&
        !a.responsibleNorm.includes('volunteer')
      ) {
        const ownerMsg = `Overlapping ownership: "${a.responsible}" is assigned to both "${a.activity}" (${a.startTime}–${a.endTime}) and "${b.activity}" (${b.startTime}–${b.endTime}).`;
        conflicts.push({ a: a.id, b: b.id, sharedOwner: a.responsible, message: ownerMsg });
        issues.push({
          severity: 'high',
          category: 'schedule',
          message: ownerMsg,
          affectedItem: `${a.id}, ${b.id}`,
        });
      }
    }
  }

  return { parsedBlocks, conflicts, issues, warnings };
}

/**
 * Deterministic completeness & guest-capacity validation.
 */
export function analyzeCompleteness(eventInput, workhorse, budgetReport) {
  const issues = [];
  const warnings = [];
  const checklist = Array.isArray(workhorse?.checklist) ? workhorse.checklist : [];

  if (checklist.length < 5) {
    issues.push({
      severity: 'high',
      category: 'completeness',
      message: `Checklist only contains ${checklist.length} items; at least 5 actionable tasks are required to cover setup, execution, and safety.`,
      affectedItem: 'checklist',
    });
  }

  const foodEntry = budgetReport.categories.find((c) => c.category === 'Food and refreshments');
  const perGuestFood = eventInput.guestCount > 0 && foodEntry ? foodEntry.amount / eventInput.guestCount : 0;
  const perGuestTotal = eventInput.guestCount > 0 ? Number(eventInput.totalBudget) / eventInput.guestCount : 0;

  if (eventInput.guestCount >= 20 && perGuestTotal < 60) {
    issues.push({
      severity: 'medium',
      category: 'capacity',
      message: `Critically constrained budget: INR ${Math.round(perGuestTotal)} total per guest across ${eventInput.guestCount} guests cannot realistically fund commercial venue + catering without external sponsorship or a zero-cost campus hall.`,
      affectedItem: 'totalBudget',
    });
  } else if (eventInput.guestCount >= 20 && perGuestFood < 80) {
    warnings.push({
      category: 'operational',
      message: `Food budget averages INR ${Math.round(perGuestFood)} per guest across ${eventInput.guestCount} guests—consider light refreshments only or shifting buffer funds.`,
    });
  }

  if (eventInput.guestCount >= 250) {
    warnings.push({
      category: 'operational',
      message: `Large crowd scale (${eventInput.guestCount} guests): deploy at least 2 parallel registration counters and staggered catering queues to avoid bottlenecks.`,
    });
  }

  return { issues, warnings, checklistCount: checklist.length, perGuestFood: Math.round(perGuestFood) };
}

/**
 * Master deterministic validation gate combining budget, schedule, and completeness checks.
 */
export function runDeterministicValidation(eventInput, mastermind, workhorse) {
  const budgetReport = analyzeBudget(workhorse, Number(eventInput.totalBudget));
  const scheduleReport = analyzeSchedule(workhorse, mastermind);
  const completenessReport = analyzeCompleteness(eventInput, workhorse, budgetReport);

  const allIssues = [
    ...budgetReport.issues,
    ...scheduleReport.issues,
    ...completenessReport.issues,
  ];
  const allWarnings = [...scheduleReport.warnings, ...completenessReport.warnings];

  return {
    passed: allIssues.length === 0,
    budgetReport,
    scheduleReport,
    completenessReport,
    issues: allIssues,
    warnings: allWarnings,
  };
}
