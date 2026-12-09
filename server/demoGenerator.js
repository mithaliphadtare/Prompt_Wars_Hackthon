import { BUDGET_CATEGORIES } from './prompts.js';

/**
 * Event-type templates used ONLY in clearly labelled Demo Mode when GEMINI_API_KEY
 * is not configured on the server. Outputs are dynamically adapted to the user's
 * exact event type, date, INR budget, guest count, and requirements.
 */
const EVENT_TEMPLATES = {
  Hackathon: {
    titlePrefix: 'SprintHack',
    window: { startTime: '08:30', endTime: '21:30', totalHours: 13 },
    weights: {
      Venue: 0.2,
      'Food and refreshments': 0.32,
      Marketing: 0.08,
      Equipment: 0.18,
      Logistics: 0.1,
      Decorations: 0.04,
      Miscellaneous: 0.08,
    },
    blocks: [
      ['08:30', '09:30', 'Participant Check-in & Swag Kit Distribution', 'Registration Team', ['Registration Desk', 'Lobby'], 'Badge verification, Wi-Fi credential handouts, and team table assignment.'],
      ['09:30', '10:15', 'Opening Keynote & Problem Statement Reveal', 'Event Lead & MC', ['Main Auditorium', 'AV Rig'], 'Sponsor welcome, judging rubric walkthrough, and API/track briefings.'],
      ['10:15', '13:00', 'Hacking Sprint I & Mentor Office Hours', 'Tech Mentors', ['Hacking Floor', 'Mentor Pods'], 'Architecture validation, team ideation, and first prototype checkpoints.'],
      ['13:00', '14:00', 'Working Lunch & Networking', 'Hospitality Team', ['Dining Zone'], 'Buffet service with clearly labelled veg/non-veg and allergen stations.'],
      ['14:00', '17:30', 'Hacking Sprint II & Mid-Point Tech Check', 'Engineering Leads', ['Hacking Floor', 'Power Grid'], 'Mid-hackathon progress review, cloud/API debugging, and mid-day chai/snacks.'],
      ['17:30', '18:30', 'Code Freeze & Demo Dry-Run', 'Stage Ops', ['Main Auditorium', 'AV Rig'], 'Repo submission lock, HDMI/adapter verification, and pitch deck upload.'],
      ['18:30', '20:30', 'Live Project Demos & Jury Q&A', 'Judging Panel', ['Main Auditorium', 'AV Rig'], '3-minute live pitches + 2-minute technical Q&A per finalist team.'],
      ['20:30', '21:30', 'Awards Ceremony, Closing & Wrap-Up', 'Organizing Committee', ['Main Auditorium'], 'Winner announcements, prize distribution, feedback QR scan, and venue reset.'],
    ],
  },
  'College Fest': {
    titlePrefix: 'Aurora Campus Fest',
    window: { startTime: '09:00', endTime: '21:00', totalHours: 12 },
    weights: {
      Venue: 0.22,
      'Food and refreshments': 0.24,
      Marketing: 0.12,
      Equipment: 0.18,
      Logistics: 0.1,
      Decorations: 0.09,
      Miscellaneous: 0.05,
    },
    blocks: [
      ['09:00', '10:00', 'Gate Entry, Pass Scanning & Volunteer Briefing', 'Security & Reg Desk', ['Main Gate', 'Registration Desk'], 'QR pass validation, wristband issue, and emergency marshals briefing.'],
      ['10:00', '11:00', 'Inaugural Showcase & Cultural Opening', 'Cultural Council', ['Main Stage', 'Sound Rig'], 'Lighting ceremony, dean/guest address, and opening ensemble performance.'],
      ['11:15', '13:15', 'Flagship Competitions & Innovation Expo', 'Track Coordinators', ['Activity Zones', 'Expo Booths'], 'Parallel inter-college contests, tech stalls, and art installations.'],
      ['13:15', '14:15', 'Food Court Rush & Acoustic Lounge', 'Hospitality & Indie Club', ['Food Court', 'Lawn Gazebo'], 'Staggered lunch slots and acoustic student sets to ease queue congestion.'],
      ['14:30', '17:00', 'Finals Showcase & Battle of Bands', 'Production Crew', ['Main Stage', 'Sound Rig'], 'High-energy finals, live scoring, and sponsor engagement activations.'],
      ['17:15', '19:30', 'Headline Cultural Night & Pro-Show', 'Stage Director', ['Main Stage', 'Lighting Console'], 'Main evening performance with dedicated crowd-barrier supervision.'],
      ['19:30', '21:00', 'Prize Distribution & Safe Dispersal', 'Core Committee', ['Main Stage', 'Main Gate'], 'Trophy handover, sponsor shoutouts, and supervised campus exit.'],
    ],
  },
  'Technical Workshop': {
    titlePrefix: 'Hands-On Tech Lab',
    window: { startTime: '09:30', endTime: '17:30', totalHours: 8 },
    weights: {
      Venue: 0.22,
      'Food and refreshments': 0.26,
      Marketing: 0.1,
      Equipment: 0.22,
      Logistics: 0.1,
      Decorations: 0.03,
      Miscellaneous: 0.07,
    },
    blocks: [
      ['09:30', '10:00', 'Check-in, Wi-Fi & Repo Setup Verification', 'Lab Volunteers', ['Workshop Hall', 'Registration Desk'], 'Verify attendee laptops, starter repos, and local dev environments.'],
      ['10:00', '11:30', 'Module 1: Core Architecture & Guided Walkthrough', 'Lead Instructor', ['Workshop Hall', 'Projector'], 'Interactive conceptual foundation followed by live coding setup.'],
      ['11:30', '11:50', 'Coffee Break & Peer Q&A', 'Hospitality Team', ['Foyer'], 'Tea/coffee service and 1-on-1 troubleshooting for blocked attendees.'],
      ['11:50', '13:30', 'Module 2: Hands-On Build Lab', 'Instructor & TAs', ['Workshop Hall', 'Projector'], 'Guided implementation exercise with roving TA support.'],
      ['13:30', '14:30', 'Lunch & Networking Mixer', 'Hospitality Team', ['Dining Area'], 'Seated lunch and informal architecture discussions.'],
      ['14:30', '16:30', 'Module 3: Deployment, Testing & Capstone Sprint', 'Lead Instructor', ['Workshop Hall', 'Projector'], 'Production deployment walkthrough and mini-challenge demos.'],
      ['16:30', '17:30', 'Participant Demos, Certificates & Feedback', 'Organizing Team', ['Workshop Hall'], 'Lightning showcase, digital certificate release, and wrap-up.'],
    ],
  },
  Conference: {
    titlePrefix: 'Summit & Conference',
    window: { startTime: '08:30', endTime: '18:30', totalHours: 10 },
    weights: {
      Venue: 0.28,
      'Food and refreshments': 0.28,
      Marketing: 0.12,
      Equipment: 0.15,
      Logistics: 0.08,
      Decorations: 0.04,
      Miscellaneous: 0.05,
    },
    blocks: [
      ['08:30', '09:30', 'Delegate Registration & Breakfast Networking', 'Delegate Desk', ['Foyer', 'Registration Desk'], 'Lanyard pickup, speaker green-room check-in, and morning tea.'],
      ['09:30', '10:45', 'Opening Keynote & Industry State of the Art', 'Program Chair', ['Plenary Hall', 'AV Rig'], 'Executive welcome and flagship keynote address with live Q&A.'],
      ['11:00', '12:45', 'Expert Panel & Technical Track Sessions', 'Track Moderators', ['Plenary Hall', 'Breakout Room A'], 'Moderated panel debate plus parallel deep-dive paper/case talks.'],
      ['12:45', '13:45', 'Executive Lunch & Sponsor Showcase', 'Hospitality Team', ['Banquet Area'], 'Curated lunch service and partner booth walkthroughs.'],
      ['13:45', '15:45', 'Afternoon Lightning Talks & Fireside Chat', 'Stage Manager', ['Plenary Hall', 'AV Rig'], 'Rapid 15-minute insights and candid fireside interview.'],
      ['16:00', '17:30', 'Closing Plenary & Roundtables', 'Program Chair', ['Plenary Hall'], 'Actionable takeaways synthesis and community commitments.'],
      ['17:30', '18:30', 'High-Tea Mixer & Wrap-Up', 'Hospitality Team', ['Foyer'], 'Closing networking reception and venue teardown.'],
    ],
  },
  'Birthday Party': {
    titlePrefix: 'Milestone Celebration',
    window: { startTime: '17:00', endTime: '22:30', totalHours: 5.5 },
    weights: {
      Venue: 0.24,
      'Food and refreshments': 0.36,
      Marketing: 0.03,
      Equipment: 0.1,
      Logistics: 0.07,
      Decorations: 0.14,
      Miscellaneous: 0.06,
    },
    blocks: [
      ['17:00', '17:45', 'Final Decor Check, Music Test & Host Arrival', 'Decor & Sound Crew', ['Banquet Hall', 'DJ Console'], 'Balloon arch/floral inspection, playlist cue check, and photo backdrop lighting.'],
      ['17:45', '18:30', 'Guest Welcome, Mocktails & Polaroid Corner', 'Host Family & Ushers', ['Entrance Lounge'], 'Welcome drinks, gift table check-in, and guestbook/photo booth ops.'],
      ['18:30', '19:30', 'Interactive Party Games & Icebreakers', 'Emcee', ['Main Floor', 'Sound System'], 'Curated group games, trivia, and upbeat background music.'],
      ['19:30', '20:15', 'Cake Cutting Ceremony & Toasts', 'Host & Photographer', ['Center Stage', 'Camera Rig'], 'Spotlight cake entrance, birthday song, family speeches, and group portraits.'],
      ['20:15', '21:30', 'Dinner Buffet & Dessert Bar', 'Catering Lead', ['Dining Zone'], 'Hot starters, main course service, and dessert counter replenishment.'],
      ['21:30', '22:30', 'Dance Floor & Return Gift Farewell', 'DJ & Ushers', ['Main Floor', 'Exit Desk'], 'Open dance set and organized return-gift handover at departure.'],
    ],
  },
  'Cultural Event': {
    titlePrefix: 'Sanskriti Cultural Showcase',
    window: { startTime: '15:00', endTime: '21:30', totalHours: 6.5 },
    weights: {
      Venue: 0.24,
      'Food and refreshments': 0.22,
      Marketing: 0.11,
      Equipment: 0.18,
      Logistics: 0.09,
      Decorations: 0.11,
      Miscellaneous: 0.05,
    },
    blocks: [
      ['15:00', '16:00', 'Stage Soundcheck, Green Room & Artist Check-in', 'Stage Manager', ['Main Stage', 'Green Room'], 'Mic line checks, lighting cues, and costume/prop staging.'],
      ['16:00', '16:45', 'Audience Seating & Heritage Exhibition Walk', 'Hospitality Ushers', ['Auditorium Lobby'], 'Guest seating, cultural photo gallery, and welcome refreshments.'],
      ['16:45', '17:30', 'Lamp Lighting & Classical Opening Invocation', 'Cultural Lead', ['Main Stage', 'AV Rig'], 'Traditional inauguration followed by classical music/dance opening.'],
      ['17:30', '19:15', 'Ensemble Showcase & Folk Performances', 'Production Team', ['Main Stage', 'Lighting Rig'], 'Curated sequence of regional, theatrical, and fusion acts.'],
      ['19:15', '19:50', 'Intermission & Artisan Refreshments', 'Catering Crew', ['Courtyard'], 'Traditional snacks, beverages, and artist meet-and-greet.'],
      ['19:50', '21:00', 'Grand Finale & Collaborative Medley', 'Stage Director', ['Main Stage', 'AV Rig'], 'Flagship troupe performance and standing ovation curtain call.'],
      ['21:00', '21:30', 'Felicitation & Venue Dispersal', 'Organizing Team', ['Main Stage', 'Exit Gate'], 'Mementos for performers, sponsor thanks, and orderly exit.'],
    ],
  },
};

function selectTemplate(eventType, requirements = '') {
  const base = EVENT_TEMPLATES[eventType] || EVENT_TEMPLATES.Conference;
  const reqLower = String(requirements || '').toLowerCase();
  const isTightSchedule =
    reqLower.includes('tight') ||
    reqLower.includes('compact') ||
    reqLower.includes('3 hour') ||
    reqLower.includes('3-hour') ||
    reqLower.includes('2 hour') ||
    reqLower.includes('2-hour') ||
    reqLower.includes('half day') ||
    reqLower.includes('half-day');

  if (!isTightSchedule) return base;

  return {
    ...base,
    window: { startTime: '14:00', endTime: '17:30', totalHours: 3.5 },
    blocks: [
      ['14:00', '14:30', 'Express QR Check-in & Setup Verification', 'Registration Team', ['Registration Desk', 'Lobby'], 'Rapid badge scanning, seating allocation, and equipment check.'],
      ['14:30', '15:20', 'Opening Session & Core Briefing', 'Program Lead', ['Main Hall', 'AV Rig'], 'Focused welcome and primary keynote/session delivery.'],
      ['15:20', '15:40', 'Quick Refreshment Break & Networking', 'Hospitality Team', ['Foyer'], 'Pre-packed refreshments to keep transition under 20 minutes.'],
      ['15:40', '16:50', 'Interactive Sprint / Main Showcase', 'Track Leads', ['Main Hall', 'Activity Pods'], 'Core high-density collaborative or showcase session.'],
      ['16:50', '17:30', 'Closing Remarks, Action Wrap & Teardown', 'Organizing Team', ['Main Hall'], 'Key takeaways, feedback QR scan, and prompt hall clearance.'],
    ],
  };
}

function buildMastermindDemo(eventInput, tpl) {
  const label = eventInput.eventType === 'Custom Event' && eventInput.customEventName
    ? eventInput.customEventName
    : `${tpl.titlePrefix} (${eventInput.eventType})`;

  const reqSnippet = eventInput.requirements?.trim()
    ? ` Key custom requirements incorporated: ${eventInput.requirements.trim().slice(0, 140)}.`
    : '';

  return {
    eventName: `${label} – ${eventInput.guestCount} Guests`,
    eventObjective: `Deliver a seamless, high-impact ${eventInput.eventType.toLowerCase()} on ${eventInput.eventDate} for ${eventInput.guestCount} guests within an INR ${Number(eventInput.totalBudget).toLocaleString('en-IN')} ceiling.${reqSnippet}`,
    targetAudience: `${eventInput.guestCount} attendees seeking an engaging, punctual, and well-hosted ${eventInput.eventType.toLowerCase()} experience.`,
    executionStrategy: `Front-load vendor confirmation and technical rehearsal 48 hours prior, keep a dedicated 6-8% contingency reserve inside Miscellaneous, and assign distinct owners to simultaneous registration, stage, and hospitality tracks.`,
    eventDurationWindow: tpl.window,
    taskBreakdown: [
      { id: 'T1', title: 'Lock venue contract, floor layout & capacity clearance', phase: 'Pre-Event', priority: 'Critical', estimatedDurationMinutes: 180, dependencies: [], requiredResources: ['Operations Lead', 'Venue Floor Plan'], rationale: 'Fixes physical constraints and safety capacity early.' },
      { id: 'T2', title: 'Finalize catering headcount & dietary matrix', phase: 'Pre-Event', priority: 'Critical', estimatedDurationMinutes: 120, dependencies: ['T1'], requiredResources: ['Hospitality Team'], rationale: `Food scales linearly across ${eventInput.guestCount} guests and anchors budget.` },
      { id: 'T3', title: 'Book AV, power backup, stage lighting & internet', phase: 'Pre-Event', priority: 'High', estimatedDurationMinutes: 120, dependencies: ['T1'], requiredResources: ['Tech Lead', 'AV Rig'], rationale: 'Prevents single-point technical failures during live sessions.' },
      { id: 'T4', title: 'Launch digital invites, registration QR & signage', phase: 'Pre-Event', priority: 'High', estimatedDurationMinutes: 150, dependencies: ['T1'], requiredResources: ['Marketing Team'], rationale: 'Drives RSVP accuracy and smooth check-in flow.' },
      { id: 'T5', title: 'Procure decor, badges, kits & emergency medical kit', phase: 'Pre-Event', priority: 'Medium', estimatedDurationMinutes: 120, dependencies: ['T2', 'T4'], requiredResources: ['Logistics Lead'], rationale: 'Consolidates vendor deliveries into one pre-event window.' },
      { id: 'T6', title: 'Execute full AV soundcheck & venue staging', phase: 'Setup', priority: 'Critical', estimatedDurationMinutes: 90, dependencies: ['T3', 'T5'], requiredResources: ['Tech Lead', 'Stage Ops'], rationale: 'Catches mic, projector, or power issues before doors open.' },
      { id: 'T7', title: 'Operate guest check-in & main run-of-show', phase: 'Execution', priority: 'Critical', estimatedDurationMinutes: 360, dependencies: ['T6'], requiredResources: ['All Track Leads'], rationale: 'Maintains schedule punctuality and crowd comfort.' },
      { id: 'T8', title: 'Post-event teardown, vendor settlement & feedback', phase: 'Wrap-Up', priority: 'High', estimatedDurationMinutes: 90, dependencies: ['T7'], requiredResources: ['Operations Lead', 'Finance Desk'], rationale: 'Ensures clean venue handover and final invoice reconciliation.' },
    ],
    criticalPath: ['T1', 'T3', 'T6', 'T7', 'T8'],
    keyMilestones: [
      'Venue & core vendors locked (T-14 days)',
      'Final RSVP count & dietary lock (T-4 days)',
      'Zero-defect AV & safety rehearsal complete (T-2 hours)',
    ],
  };
}

function allocateBudgetFromWeights(totalBudget, weights, keepReserve = true) {
  // Keep a small 2% unallocated buffer when feasible so remainingBudget > 0,
  // unless totalBudget is tiny.
  const targetSpend = keepReserve && totalBudget >= 10000 ? Math.floor(totalBudget * 0.96) : totalBudget;
  let allocatedSoFar = 0;

  const categories = BUDGET_CATEGORIES.map((category, index) => {
    const isLast = index === BUDGET_CATEGORIES.length - 1;
    let amount;
    if (isLast) {
      amount = Math.max(0, targetSpend - allocatedSoFar);
    } else {
      amount = Math.floor((targetSpend * (weights[category] || 0.1)) / 100) * 100;
      if (amount === 0 && targetSpend >= 700) {
        amount = Math.floor(targetSpend * (weights[category] || 0.1));
      }
      allocatedSoFar += amount;
    }

    const rationales = {
      Venue: 'Hall rental, utilities, seating, and cleaning charges',
      'Food and refreshments': 'Per-guest meals, hydration stations, and service staff',
      Marketing: 'Event branding, digital outreach, and wayfinding signage',
      Equipment: 'Audio-visual system, mics, screens, and power backup',
      Logistics: 'Transport, attendee badges, volunteer kits, and ops supplies',
      Decorations: 'Stage backdrop, ambient lighting, and thematic decor',
      Miscellaneous: 'Contingency reserve, first-aid kit, and spot expenses',
    };

    return {
      category,
      amount,
      rationale: rationales[category],
    };
  });

  return categories;
}

function buildWorkhorseDemo(eventInput, tpl, attempt = 1, simulateCatch = false) {
  const budget = Number(eventInput.totalBudget);
  const categories = allocateBudgetFromWeights(budget, tpl.weights, true);

  // If simulating a realistic Attempt 1 catch for Devil's Advocate demonstration,
  // introduce a realistic subtle budget overrun OR resource overlap on Attempt 1 that
  // gets cleanly fixed on Attempt 2!
  if (attempt === 1 && simulateCatch) {
    categories[1].amount += Math.max(2500, Math.round(budget * 0.06));
  }

  const schedule = tpl.blocks.map((block, idx) => ({
    id: `S${idx + 1}`,
    startTime: block[0],
    endTime: block[1],
    activity: block[2],
    responsible: block[3],
    resources: block[4],
    description: block[5],
    dependencies: idx === 0 ? ['T6'] : ['T7'],
  }));

  if (attempt === 1 && simulateCatch && schedule.length >= 2) {
    // Also introduce a realistic resource overlap between S1 and S2 for Devil's Advocate to flag
    schedule[1].startTime = schedule[0].startTime;
    schedule[1].resources = [...new Set([...schedule[1].resources, schedule[0].resources[0]])];
  }

  const reqLine = eventInput.requirements?.trim()
    ? `Verify custom requirement readiness: "${eventInput.requirements.trim().slice(0, 100)}"`
    : 'Confirm accessibility ramps, signage, and emergency exit visibility';

  const checklist = [
    { id: 'C1', task: 'Sign venue booking agreement & verify fire/safety NOC', priority: 'Critical', responsible: 'Operations Lead', deadline: '21 days before', category: 'Venue' },
    { id: 'C2', task: `Confirm catering menu & headcount buffer for ${eventInput.guestCount} guests`, priority: 'Critical', responsible: 'Hospitality Lead', deadline: '7 days before', category: 'Catering' },
    { id: 'C3', task: 'Test projectors, wireless mics, Wi-Fi bandwidth & backup generator', priority: 'Critical', responsible: 'Tech Lead', deadline: '1 day before', category: 'Technical' },
    { id: 'C4', task: 'Publish event schedule, venue map & QR check-in passes', priority: 'High', responsible: 'Marketing Lead', deadline: '10 days before', category: 'Marketing' },
    { id: 'C5', task: 'Print directional standees, name badges & volunteer lanyards', priority: 'High', responsible: 'Logistics Lead', deadline: '3 days before', category: 'Logistics' },
    { id: 'C6', task: 'Assemble first-aid kit, bottled water crates & backup power strips', priority: 'High', responsible: 'Safety Officer', deadline: '1 day before', category: 'Safety' },
    { id: 'C7', task: reqLine, priority: 'High', responsible: 'Program Coordinator', deadline: '2 days before', category: 'Logistics' },
    { id: 'C8', task: 'Brief volunteer squad on check-in flow & VIP/speaker escort', priority: 'Medium', responsible: 'Volunteer Coordinator', deadline: 'Event morning (-90m)', category: 'Logistics' },
    { id: 'C9', task: 'Capture attendance metrics & send post-event feedback form', priority: 'Medium', responsible: 'Marketing Lead', deadline: 'Event wrap-up', category: 'Marketing' },
    { id: 'C10', task: 'Complete venue inspection, deposit refund & vendor settlements', priority: 'High', responsible: 'Finance Desk', deadline: '1 day after', category: 'Venue' },
  ];

  return {
    executionSummary:
      attempt > 1
        ? `Revised execution plan eliminating initial budget overrun and shared-resource conflict while preserving a 4% contingency buffer across ${schedule.length} time blocks.`
        : `Coordinated ${schedule.length}-block run-of-show, 7-category INR budget plan, and ${checklist.length}-item checklist tailored for ${eventInput.guestCount} guests.`,
    schedule,
    budgetAllocation: {
      currency: 'INR',
      totalBudget: budget,
      categories,
    },
    checklist,
  };
}

function buildDevilsAdvocateDemo(eventInput, deterministicReport, attempt) {
  const perGuest = Number(eventInput.totalBudget) / Math.max(1, Number(eventInput.guestCount));
  const warnings = [...deterministicReport.warnings];

  if (perGuest < 250) {
    warnings.push({
      category: 'operational',
      message: `Per-guest total budget is INR ${Math.round(perGuest)}, which is tight for full-service catering—stick to boxed refreshments or sponsor-subsidized meals.`,
    });
  }
  warnings.push({
    category: 'contingency',
    message: 'Maintain a physical offline check-in roster in case venue Wi-Fi saturates during peak arrival.',
  });
  warnings.push({
    category: 'vendor',
    message: 'Confirm AV vendor arrival at least 90 minutes before doors open to absorb traffic delays.',
  });

  if (!deterministicReport.passed) {
    return {
      validationStatus: 'NEEDS_REVISION',
      issues: deterministicReport.issues,
      warnings,
      suggestedCorrections: [
        'Rebalance Food and refreshments allocation so total expenditure stays strictly at or below totalBudget.',
        'Stagger conflicting schedule start times and separate exclusive resources so no two overlapping blocks compete.',
      ],
      finalVerdict: `Attempt ${attempt} rejected by Devil's Advocate due to ${deterministicReport.issues.length} blocking conflict/budget issue(s). Sending straight back to Workhorse for automated correction.`,
    };
  }

  return {
    validationStatus: warnings.length > 0 ? 'PASSED_WITH_WARNINGS' : 'PASSED',
    issues: [],
    warnings,
    suggestedCorrections: [],
    finalVerdict: `Plan validated successfully (${deterministicReport.budgetReport.utilizationPercent}% budget utilized, INR ${deterministicReport.budgetReport.remainingBudget.toLocaleString('en-IN')} reserve retained, zero schedule or resource overlaps).`,
  };
}

export function generateDemoMastermind(eventInput) {
  const tpl = selectTemplate(eventInput.eventType, eventInput.requirements);
  return buildMastermindDemo(eventInput, tpl);
}

export function generateDemoWorkhorse(eventInput, attempt = 1, simulateCatch = false) {
  const tpl = selectTemplate(eventInput.eventType, eventInput.requirements);
  return buildWorkhorseDemo(eventInput, tpl, attempt, simulateCatch);
}

export function generateDemoDevilsAdvocate(eventInput, deterministicReport, attempt = 1) {
  return buildDevilsAdvocateDemo(eventInput, deterministicReport, attempt);
}
