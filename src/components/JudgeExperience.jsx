import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  FileText,
  BrainCircuit,
  Hammer,
  ShieldAlert,
  Flag,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ArrowDown,
  CornerUpLeft,
  Sparkles,
  IndianRupee,
  CalendarClock,
  ListChecks,
  Users,
  MousePointerClick,
  ChevronDown,
  ChevronUp,
  Terminal,
} from 'lucide-react';
import { formatINR, formatEventDate, formatTime12h } from '../utils/formatters';

const NODES = [
  {
    id: 'requirements',
    step: 'INPUT',
    title: 'EVENT REQUIREMENTS',
    role: 'User Constraints',
    color: '#211D35',
    bgSoft: 'bg-[#211D35]/6',
    borderColor: 'border-[#211D35]/20',
    Icon: FileText,
    bullets: ['Event type & date', 'INR budget ceiling', 'Guest scale & needs'],
  },
  {
    id: 'mastermind',
    step: 'AGENT 01',
    title: 'MASTERMIND',
    role: 'Strategic Planner',
    color: '#7655E8',
    bgSoft: 'bg-[#7655E8]/8',
    borderColor: 'border-[#7655E8]/35',
    Icon: BrainCircuit,
    bullets: ['Requirement analysis', 'Task decomposition', 'Dependencies & resources'],
  },
  {
    id: 'workhorse',
    step: 'AGENT 02',
    title: 'WORKHORSE',
    role: 'Execution Specialist',
    color: '#FF6B81',
    bgSoft: 'bg-[#FF6B81]/8',
    borderColor: 'border-[#FF6B81]/35',
    Icon: Hammer,
    bullets: ['Schedule generation', 'Budget allocation', 'Task checklist'],
  },
  {
    id: 'devils_advocate',
    step: 'AGENT 03',
    title: "DEVIL'S ADVOCATE",
    role: 'Risk Analyst & Validator',
    color: '#FFB547',
    bgSoft: 'bg-[#FFB547]/12',
    borderColor: 'border-[#FFB547]/50',
    Icon: ShieldAlert,
    bullets: ['Schedule conflict detection', 'Budget verification', 'Missing-task detection'],
  },
  {
    id: 'final_plan',
    step: 'OUTPUT',
    title: 'FINAL PLAN',
    role: 'Validated Output',
    color: '#65C9D7',
    bgSoft: 'bg-[#65C9D7]/14',
    borderColor: 'border-[#65C9D7]/55',
    Icon: Flag,
    bullets: ['Budget status', 'Schedule status', 'Remaining warnings'],
  },
];

const LOOP_STAGES = [
  { num: '01', label: 'Initial Plan', sub: 'Workhorse Draft', color: '#FF6B81' },
  { num: '02', label: 'Problems Detected', sub: "Devil's Advocate", color: '#FFB547' },
  { num: '03', label: 'Feedback Sent Back', sub: 'Return to Workhorse', color: '#7655E8' },
  { num: '04', label: 'Plan Revised', sub: 'Conflicts & Math Fixed', color: '#FF6B81' },
  { num: '05', label: 'Revalidated', sub: 'Ready for Execution', color: '#65C9D7' },
];

export function JudgeExperience({ planResult, agentStates, completedTaskIds }) {
  const [selectedNode, setSelectedNode] = useState('mastermind');
  const [showRawLogs, setShowRawLogs] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  if (!planResult) return null;

  const {
    eventInput,
    mastermind,
    workhorse,
    validation,
    correctionHistory = [],
    deterministicReport,
    mode,
    isJudgeSample,
  } = planResult;

  const budget = workhorse.budgetAllocation;
  const completedCount = (workhorse.checklist || []).filter((c) =>
    completedTaskIds.includes(c.id)
  ).length;
  const agentsCompleted = ['mastermind', 'workhorse', 'devils_advocate'].filter(
    (k) => (agentStates?.[k] || 'completed') === 'completed'
  ).length;
  const hasCorrections = correctionHistory.length > 0;
  const passedFinal = validation.validationStatus !== 'NEEDS_REVISION';

  const getNodeStatusLabel = (id) => {
    if (id === 'requirements') return 'Captured';
    const st = agentStates?.[id] || 'completed';
    if (st === 'completed') return id === 'final_plan' && !passedFinal ? 'Flagged' : 'Completed';
    if (st === 'processing') return 'Processing';
    if (st === 'revising') return 'Revising';
    if (st === 'needs_revision') return 'Correction Sent';
    if (st === 'failed') return 'Failed';
    return 'Completed';
  };

  return (
    <div className="no-print space-y-10">
      {/* 1. JUDGE MODE HEADER */}
      <section
        aria-label="Judge orchestration overview"
        className="relative overflow-hidden rounded-[2rem] border border-[#7655E8]/20 bg-white p-6 shadow-[0_22px_60px_-24px_rgba(118,85,232,0.24)] sm:p-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#7655E8]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#65C9D7]/12 blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#7655E8]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#7655E8]">
                AGENT TRIO / LIVE ORCHESTRATION
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
                  isJudgeSample || mode === 'demo'
                    ? 'bg-[#FFB547]/25 text-[#9A5B00]'
                    : 'bg-[#65C9D7]/22 text-[#0F7C8C]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {isJudgeSample
                  ? 'SAMPLE EVENT · DEMO MODE'
                  : mode === 'demo'
                    ? 'CUSTOM EVENT · DEMO MODE'
                    : 'LIVE GEMINI · ORCHESTRATED'}
              </span>
            </div>

            <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-[#211D35] sm:text-5xl">
              Watch Intelligence{' '}
              <span className="text-gradient-animated">Work Together.</span>
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#211D35]/75 sm:text-lg">
              Three specialized agents collaborate, challenge decisions, and refine your event plan
              into a validated output.
            </p>
          </div>

          {/* Real Telemetry Counters */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <HeaderMetric
              label="Correction Loops"
              value={String(correctionHistory.length)}
              accent="#FF6B81"
            />
            <HeaderMetric
              label="Validation"
              value={
                validation.validationStatus === 'PASSED'
                  ? 'PASSED'
                  : validation.validationStatus === 'PASSED_WITH_WARNINGS'
                    ? 'VERIFIED*'
                    : 'ISSUES'
              }
              accent="#0F7C8C"
            />
            <HeaderMetric
              label="Agents Done"
              value={`${agentsCompleted} / 3`}
              accent="#7655E8"
            />
          </div>
        </div>
      </section>

      {/* 2 & 3 & 4. INTERACTIVE VISUAL ORCHESTRATION GRAPH + INSPECTOR */}
      <section
        aria-label="Interactive AI orchestration graph"
        className="rounded-[2rem] border border-[#7655E8]/18 bg-white p-6 shadow-[0_18px_50px_-20px_rgba(33,29,53,0.14)] sm:p-8"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-[#211D35]/10 pb-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-bold text-[#211D35] sm:text-2xl">
              Interactive Orchestration Flow
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#211D35]/65 sm:text-sm">
              <MousePointerClick className="h-4 w-4 text-[#7655E8]" />
              Click any node to inspect its actual inputs, outputs, and validation decisions.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-[#F8F7FF] px-3.5 py-1.5 text-xs font-semibold text-[#7655E8] sm:self-auto">
            {mastermind.eventName}
          </span>
        </div>

        <div className="mt-7 grid items-start gap-8 lg:grid-cols-12">
          {/* LEFT: Visual Orchestration Graph */}
          <div className="relative lg:col-span-6">
            <div className="relative flex flex-col items-center">
              {/* Top 4 Sequential Nodes: Requirements -> Mastermind -> Workhorse -> Devil's Advocate */}
              {NODES.slice(0, 4).map((node, index) => {
                const isSelected = selectedNode === node.id;
                const NodeIcon = node.Icon;
                const statusLabel = getNodeStatusLabel(node.id);
                const isWorkhorseTarget = node.id === 'workhorse' && hasCorrections;

                return (
                  <React.Fragment key={node.id}>
                    <div className="relative w-full max-w-md">
                      <button
                        type="button"
                        onClick={() => setSelectedNode(node.id)}
                        className={`group relative w-full rounded-2xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7655E8] ${
                          isSelected
                            ? 'bg-white shadow-lg ring-2 ring-offset-1'
                            : 'bg-[#F8F7FF]/65 hover:bg-white hover:shadow-md'
                        } ${node.borderColor}`}
                        style={isSelected ? { '--tw-ring-color': node.color } : undefined}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                              style={{ backgroundColor: node.color }}
                            >
                              <NodeIcon className="h-5 w-5" />
                            </div>
                            <div>
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#211D35]/50">
                                {node.step} • {node.role}
                              </span>
                              <span className="font-display block text-base font-bold text-[#211D35]">
                                {node.title}
                              </span>
                            </div>
                          </div>

                          <span
                            className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                            style={{
                              backgroundColor: `${node.color}18`,
                              color: node.color === '#FFB547' ? '#9A5B00' : node.color,
                            }}
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {node.bullets.map((b) => (
                            <span
                              key={b}
                              className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-[#211D35]/75 shadow-2xs"
                            >
                              {b}
                            </span>
                          ))}
                        </div>
                      </button>

                      {/* Return-loop target tag on Workhorse when a correction occurred */}
                      {isWorkhorseTarget && (
                        <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[11px] font-semibold text-[#D9435B] md:hidden">
                          <CornerUpLeft className="h-3.5 w-3.5" />
                          <span>Receives revision feedback from Devil&apos;s Advocate</span>
                        </div>
                      )}
                    </div>

                    {/* Animated Vertical SVG Connector between nodes 0->1->2->3 */}
                    {index < 3 && (
                      <VerticalFlowConnector
                        fromColor={node.color}
                        toColor={NODES[index + 1].color}
                        label={
                          index === 0
                            ? 'Brief & Constraints'
                            : index === 1
                              ? 'Strategic Blueprint'
                              : 'Schedule, Budget & Checklist'
                        }
                        reducedMotion={prefersReducedMotion}
                      />
                    )}
                  </React.Fragment>
                );
              })}

              {/* Decision Split Gate: APPROVED vs NEEDS FIXES -> CORRECTION LOOP */}
              <div className="w-full max-w-md pt-1">
                {/* Branching SVG Paths (Desktop & Tablet) */}
                <div className="relative mx-auto hidden h-28 w-full md:block" aria-hidden="true">
                  <svg viewBox="0 0 400 112" className="h-full w-full overflow-visible">
                    {/* Left Branch: APPROVED */}
                    <path
                      d="M 200 4 C 200 44, 95 36, 95 96"
                      fill="none"
                      stroke="#65C9D7"
                      strokeWidth="2.5"
                      strokeOpacity={passedFinal ? 0.9 : 0.3}
                    />
                    {/* Right Branch: NEEDS FIXES */}
                    <path
                      d="M 200 4 C 200 44, 305 36, 305 96"
                      fill="none"
                      stroke="#FFB547"
                      strokeWidth="2.5"
                      strokeDasharray="5 4"
                      strokeOpacity={hasCorrections ? 0.95 : 0.35}
                    />
                    {/* Animated flowing particle on active branch */}
                    {!prefersReducedMotion && (
                      <>
                        {passedFinal && (
                          <circle r="4" fill="#65C9D7">
                            <animateMotion dur="2.2s" repeatCount="indefinite" path="M 200 4 C 200 44, 95 36, 95 96" />
                          </circle>
                        )}
                        {hasCorrections && (
                          <circle r="4" fill="#FF6B81">
                            <animateMotion dur="2.4s" repeatCount="indefinite" path="M 200 4 C 200 44, 305 36, 305 96" />
                          </circle>
                        )}
                      </>
                    )}
                  </svg>
                  <div className="pointer-events-none absolute inset-x-0 top-5 flex justify-between px-4 text-[10px] font-bold uppercase tracking-wider">
                    <span className="rounded-full bg-[#65C9D7]/20 px-2.5 py-0.5 text-[#0F7C8C]">
                      Approved
                    </span>
                    <span className="rounded-full bg-[#FFB547]/25 px-2.5 py-0.5 text-[#9A5B00]">
                      Needs Fixes
                    </span>
                  </div>
                </div>

                {/* Branch Decision Cards */}
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 md:mt-0">
                  <div
                    className={`rounded-2xl border p-3.5 text-xs ${
                      passedFinal
                        ? 'border-[#65C9D7]/60 bg-[#65C9D7]/12 text-[#0F7C8C]'
                        : 'border-[#211D35]/10 bg-[#F8F7FF] text-[#211D35]/60'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>APPROVED PATH</span>
                    </div>
                    <p className="mt-1 leading-relaxed">
                      {passedFinal
                        ? 'Zero blocking errors; proceeds to Final Plan.'
                        : 'Blocked until issues are resolved.'}
                    </p>
                  </div>

                  <div
                    className={`rounded-2xl border p-3.5 text-xs ${
                      hasCorrections
                        ? 'border-[#FF6B81]/50 bg-[#FF6B81]/10 text-[#B4233C]'
                        : 'border-[#211D35]/10 bg-[#F8F7FF] text-[#211D35]/60'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <RefreshCw className="h-4 w-4 shrink-0" />
                      <span>CORRECTION LOOP</span>
                    </div>
                    <p className="mt-1 leading-relaxed">
                      {hasCorrections
                        ? `Triggered ${correctionHistory.length}× → Returned to Workhorse for repair.`
                        : 'Not triggered (clean first pass).'}
                    </p>
                  </div>
                </div>

                {/* Curved SVG Return Path indicator */}
                {hasCorrections && (
                  <div className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#FF6B81]/45 bg-[#FF6B81]/6 px-3.5 py-2 text-xs font-semibold text-[#D9435B]">
                    <CornerUpLeft className="h-4 w-4 shrink-0" />
                    <span>
                      Return to Workhorse ({correctionHistory.length} revision cycle) → Re-audited by Devil&apos;s Advocate
                    </span>
                  </div>
                )}
              </div>

              <VerticalFlowConnector
                fromColor="#65C9D7"
                toColor="#65C9D7"
                label="Converged Verified Output"
                reducedMotion={prefersReducedMotion}
              />

              {/* Final Node: FINAL PLAN */}
              {(() => {
                const finalNode = NODES[4];
                const isSelected = selectedNode === 'final_plan';
                const FinalIcon = finalNode.Icon;
                return (
                  <div className="w-full max-w-md">
                    <button
                      type="button"
                      onClick={() => setSelectedNode('final_plan')}
                      className={`w-full rounded-2xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#65C9D7] ${
                        isSelected
                          ? 'bg-white shadow-lg ring-2 ring-[#65C9D7] ring-offset-1'
                          : 'bg-[#65C9D7]/10 hover:bg-white hover:shadow-md'
                      } ${finalNode.borderColor}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#65C9D7] text-[#211D35] shadow-sm">
                            <FinalIcon className="h-5 w-5" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#211D35]/55">
                              {finalNode.step} • {finalNode.role}
                            </span>
                            <span className="font-display block text-base font-bold text-[#211D35]">
                              {finalNode.title}
                            </span>
                          </div>
                        </div>
                        <span className="rounded-full bg-[#65C9D7]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#0F7C8C]">
                          {getNodeStatusLabel('final_plan')}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-[#211D35]/80 shadow-2xs">
                          Budget: {formatINR(budget.plannedExpenditure)} / {formatINR(budget.totalBudget)}
                        </span>
                        <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-[#211D35]/80 shadow-2xs">
                          Schedule: {workhorse.schedule?.length || 0} blocks
                        </span>
                        <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-[#211D35]/80 shadow-2xs">
                          Warnings: {validation.warnings?.length || 0}
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* RIGHT: Interactive Agent Detail Inspector */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <AgentInspectorPanel
              selectedNode={selectedNode}
              onSelectNode={setSelectedNode}
              planResult={planResult}
              deterministicReport={deterministicReport}
            />
          </div>
        </div>
      </section>

      {/* 5. THE SELF-CORRECTION LOOP VISUAL SECTION */}
      <section
        aria-label="The self-correction loop"
        className="rounded-[2rem] border border-[#FF6B81]/22 bg-white p-6 shadow-[0_18px_50px_-20px_rgba(255,107,129,0.2)] sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#211D35]/10 pb-5 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B81]/12 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#D9435B]">
              <RefreshCw className="h-3.5 w-3.5" />
              Adversarial Quality Gate
            </span>
            <h2 className="font-display mt-2.5 text-2xl font-bold text-[#211D35] sm:text-3xl">
              THE SELF-CORRECTION LOOP
            </h2>
            <p className="mt-1 text-sm text-[#211D35]/70">
              How Devil&apos;s Advocate and deterministic JavaScript checks force automated repairs
              before a plan reaches your team.
            </p>
          </div>
          <span
            className={`shrink-0 rounded-2xl px-4 py-2 text-xs font-bold ${
              passedFinal
                ? 'bg-[#65C9D7]/20 text-[#0F7C8C]'
                : 'bg-[#FF6B81]/18 text-[#D9435B]'
            }`}
          >
            {hasCorrections
              ? passedFinal
                ? 'Revised Plan Passed Validation'
                : 'Unresolved Issues Surfaced'
              : 'Passed First Attempt (0 Revisions)'}
          </span>
        </div>

        {/* 5-Stage Curved Loop Bar */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {LOOP_STAGES.map((stage, i) => (
            <div
              key={stage.num}
              className="relative flex flex-col justify-between rounded-2xl border border-[#211D35]/10 bg-[#F8F7FF]/75 p-4"
            >
              <div className="flex items-center justify-between">
                <span
                  className="font-display inline-flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold text-white"
                  style={{ backgroundColor: stage.color }}
                >
                  {stage.num}
                </span>
                {i < LOOP_STAGES.length - 1 && (
                  <span className="text-xs font-bold text-[#211D35]/30">→</span>
                )}
              </div>
              <div className="mt-3">
                <p className="font-display text-sm font-bold text-[#211D35]">{stage.label}</p>
                <p className="text-xs text-[#211D35]/65">{stage.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Actual Correction Details from planResult */}
        {hasCorrections ? (
          <div className="mt-6 space-y-4">
            {correctionHistory.map((cycle) => (
              <div
                key={cycle.attempt}
                className="grid gap-4 rounded-2xl border border-[#FFB547]/45 bg-[#FFB547]/8 p-5 lg:grid-cols-3"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A5B00]">
                    What Was Wrong (Attempt {cycle.attempt})
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#211D35]/70">
                    Detected by: Devil&apos;s Advocate + Deterministic JS Validator
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs text-[#211D35]/85">
                    {(cycle.issues || []).map((iss, idx) => (
                      <li key={idx} className="rounded-xl bg-white p-2.5 shadow-2xs">
                        <span className="font-bold uppercase text-[#D9435B]">
                          [{iss.category}]
                        </span>{' '}
                        {iss.message}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#7655E8]">
                    Correction Requested
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#211D35]/70">
                    Sent back to: Workhorse (Execution Specialist)
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs text-[#211D35]/85">
                    {(cycle.suggestedCorrections || []).map((corr, idx) => (
                      <li key={idx} className="rounded-xl bg-white p-2.5 shadow-2xs">
                        {corr}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-between rounded-2xl bg-white p-4 shadow-2xs">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F7C8C]">
                      Revalidation Outcome
                    </p>
                    <p className="mt-2 text-sm font-bold text-[#211D35]">
                      {passedFinal
                        ? 'Revised plan passed validation!'
                        : 'Max correction attempts reached'}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#211D35]/75">
                      {validation.finalVerdict}
                    </p>
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#0F7C8C]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Final Status: {validation.validationStatus}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#65C9D7]/45 bg-[#65C9D7]/10 p-5 text-sm text-[#0F7C8C]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">Clean First-Pass Validation</p>
              <p className="mt-1 text-xs leading-relaxed text-[#211D35]/80">
                Workhorse&apos;s initial draft satisfied all deterministic INR budget and schedule
                overlap checks on Attempt 1, so no revision loop was required.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* 6. REDESIGNED FINAL OUTPUT BANNER: YOUR EVENT PLAN. VERIFIED. */}
      <section
        aria-label="Verified event plan summary"
        className="rounded-[2rem] border border-[#65C9D7]/35 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#211D35]/10 pb-5 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#65C9D7]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0F7C8C]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verified Deliverable Summary
            </span>
            <h2 className="font-display mt-2.5 text-2xl font-bold text-[#211D35] sm:text-3xl">
              YOUR EVENT PLAN. <span className="text-gradient-violet-coral">VERIFIED.</span>
            </h2>
          </div>
          <p className="text-xs font-medium text-[#211D35]/65">
            Explore the full 5-tab interactive workspace directly below.
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          <SummaryPill
            icon={IndianRupee}
            label="Total Budget"
            value={formatINR(budget.totalBudget)}
            color="#7655E8"
          />
          <SummaryPill
            icon={IndianRupee}
            label="Allocated"
            value={formatINR(budget.plannedExpenditure)}
            color="#FF6B81"
          />
          <SummaryPill
            icon={Users}
            label="Guests"
            value={String(eventInput.guestCount)}
            color="#0F7C8C"
          />
          <SummaryPill
            icon={CalendarClock}
            label="Activities"
            value={`${workhorse.schedule?.length || 0} blocks`}
            color="#7655E8"
          />
          <SummaryPill
            icon={ListChecks}
            label="Checklist Done"
            value={`${completedCount} / ${workhorse.checklist?.length || 0}`}
            color="#0F7C8C"
          />
          <SummaryPill
            icon={CheckCircle2}
            label="Validation"
            value={validation.validationStatus === 'PASSED' ? 'PASSED' : validation.validationStatus === 'PASSED_WITH_WARNINGS' ? 'VERIFIED' : 'NEEDS FIX'}
            color={passedFinal ? '#0F7C8C' : '#D9435B'}
          />
          <SummaryPill
            icon={AlertTriangle}
            label="Warnings"
            value={String(validation.warnings?.length || 0)}
            color="#B96B00"
          />
        </div>

        {/* Collapsible Backend Execution Log for Technical Judges */}
        {planResult.activityLogs?.length > 0 && (
          <div className="mt-5 border-t border-[#211D35]/10 pt-4">
            <button
              type="button"
              onClick={() => setShowRawLogs((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F8F7FF] px-3.5 py-2 text-xs font-semibold text-[#7655E8] transition hover:bg-[#7655E8]/10"
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>
                {showRawLogs ? 'Hide' : 'View'} Agent Execution Stream ({planResult.activityLogs.length} events)
              </span>
              {showRawLogs ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            {showRawLogs && (
              <div className="mt-3 max-h-56 space-y-2 overflow-y-auto rounded-2xl bg-[#F8F7FF] p-3">
                {planResult.activityLogs.map((entry, idx) => (
                  <div
                    key={`${entry.timestamp}-${idx}`}
                    className="flex items-start gap-3 rounded-xl bg-white px-3 py-2 text-xs shadow-2xs"
                  >
                    <span className="mt-0.5 shrink-0 rounded-md bg-[#211D35] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                      {String(entry.agent || 'system').replace('_', ' ')}
                    </span>
                    <span className="flex-1 text-[#211D35]/85">{entry.message}</span>
                    {entry.attempt > 1 && (
                      <span className="shrink-0 rounded-full bg-[#FFB547]/20 px-2 py-0.5 text-[10px] font-semibold text-[#9A5B00]">
                        Pass {entry.attempt}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function HeaderMetric({ label, value, accent }) {
  return (
    <div className="rounded-2xl border border-[#211D35]/10 bg-[#F8F7FF]/80 px-4 py-3 text-center">
      <p className="text-[10px] font-bold uppercase tracking-wider text-[#211D35]/55">{label}</p>
      <p className="font-display mt-1 text-lg font-bold sm:text-xl" style={{ color: accent }}>
        {value}
      </p>
    </div>
  );
}

function VerticalFlowConnector({ fromColor, toColor, label, reducedMotion }) {
  return (
    <div className="relative flex flex-col items-center py-1" aria-hidden="true">
      <div className="relative h-8 w-0.5 overflow-hidden rounded-full bg-[#211D35]/12">
        <div
          className="h-full w-full"
          style={{ background: `linear-gradient(180deg, ${fromColor}, ${toColor})` }}
        />
        {!reducedMotion && (
          <motion.div
            animate={{ y: [-8, 32] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
            className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-white shadow-sm"
            style={{ boxShadow: `0 0 6px ${toColor}` }}
          />
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <ArrowDown className="h-3.5 w-3.5" style={{ color: toColor }} />
        {label && (
          <span className="rounded-full bg-[#F8F7FF] px-2 py-0.5 text-[10px] font-semibold text-[#211D35]/60">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

function AgentInspectorPanel({ selectedNode, onSelectNode, planResult, deterministicReport }) {
  const { eventInput, mastermind, workhorse, validation, correctionHistory = [] } = planResult;
  const budget = workhorse.budgetAllocation;

  return (
    <div className="gradient-border-card p-6 shadow-sm">
      {/* Node Quick-Switch Pills */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#211D35]/10 pb-4">
        {NODES.map((n) => {
          const active = selectedNode === n.id;
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => onSelectNode(n.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'text-white shadow-sm'
                  : 'bg-[#F8F7FF] text-[#211D35]/75 hover:bg-[#7655E8]/10'
              }`}
              style={active ? { backgroundColor: n.color } : undefined}
            >
              {n.title}
            </button>
          );
        })}
      </div>

      {/* Inspector Body */}
      <div className="mt-5">
        {selectedNode === 'requirements' && (
          <div className="space-y-4">
            <h3 className="font-display text-lg font-bold text-[#211D35]">
              Input: Event Requirements Brief
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <InfoTile label="Event Type" value={eventInput.customEventName || eventInput.eventType} />
              <InfoTile label="Event Date" value={formatEventDate(eventInput.eventDate)} />
              <InfoTile label="Total Budget" value={formatINR(eventInput.totalBudget)} />
              <InfoTile label="Guest Count" value={`${eventInput.guestCount} guests`} />
            </div>
            <div className="rounded-2xl bg-[#F8F7FF] p-4 text-xs leading-relaxed text-[#211D35]/85">
              <p className="font-bold uppercase tracking-wider text-[#211D35]/55">
                Additional Requirements
              </p>
              <p className="mt-1.5">{eventInput.requirements || 'No additional requirements provided.'}</p>
            </div>
          </div>
        )}

        {selectedNode === 'mastermind' && (
          <div className="space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7655E8]">
                Agent 1 • Strategic Planner Output
              </span>
              <h3 className="font-display mt-1 text-lg font-bold text-[#211D35]">
                {mastermind.eventName}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#211D35]/80">
                {mastermind.eventObjective}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-lg bg-[#7655E8]/10 px-2.5 py-1 font-semibold text-[#7655E8]">
                Window: {mastermind.eventDurationWindow?.startTime} – {mastermind.eventDurationWindow?.endTime}
              </span>
              <span className="rounded-lg bg-[#F8F7FF] px-2.5 py-1 font-semibold text-[#211D35]/80">
                Critical Path: {(mastermind.criticalPath || []).join(' → ')}
              </span>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#211D35]/55">
                Identified Tasks & Dependencies ({mastermind.taskBreakdown?.length || 0})
              </p>
              <div className="mt-2 max-h-64 space-y-2 overflow-y-auto pr-1">
                {(mastermind.taskBreakdown || []).map((task) => (
                  <div key={task.id} className="rounded-xl border border-[#211D35]/8 bg-[#F8F7FF]/70 p-3 text-xs">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-[#7655E8]">{task.id} • {task.phase}</span>
                      <span className="text-[#211D35]/60">{task.priority}</span>
                    </div>
                    <p className="mt-1 font-semibold text-[#211D35]">{task.title}</p>
                    <p className="mt-1 text-[11px] text-[#211D35]/65">
                      Deps: {task.dependencies?.length ? task.dependencies.join(', ') : 'None'} •
                      Resources: {(task.requiredResources || []).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedNode === 'workhorse' && (
          <div className="space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B81]">
                Agent 2 • Execution Specialist Output
              </span>
              <h3 className="font-display mt-1 text-lg font-bold text-[#211D35]">
                Schedule, INR Budget & Checklist
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#211D35]/80">
                {workhorse.executionSummary}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
              <InfoTile label="Schedule" value={`${workhorse.schedule?.length || 0} blocks`} />
              <InfoTile label="Allocated" value={formatINR(budget.plannedExpenditure)} />
              <InfoTile label="Checklist" value={`${workhorse.checklist?.length || 0} tasks`} />
            </div>

            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {(workhorse.schedule || []).slice(0, 5).map((slot) => (
                <div key={slot.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F7FF] px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#211D35]">{slot.activity}</p>
                    <p className="text-[11px] text-[#211D35]/60">{slot.responsible}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-[#FF6B81]">
                    {formatTime12h(slot.startTime)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedNode === 'devils_advocate' && (
          <div className="space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A5B00]">
                Agent 3 • Adversarial Risk & Validation Findings
              </span>
              <h3 className="font-display mt-1 text-lg font-bold text-[#211D35]">
                Status: {validation.validationStatus}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#211D35]/80">
                {validation.finalVerdict}
              </p>
            </div>

            {correctionHistory.length > 0 && (
              <div className="rounded-2xl border border-[#FFB547]/45 bg-[#FFB547]/10 p-3.5 text-xs">
                <p className="font-bold text-[#9A5B00]">
                  Caught on Pass 1 ({correctionHistory[0].issues?.length || 0} blocking issues):
                </p>
                <ul className="mt-1.5 space-y-1 text-[#211D35]/85">
                  {(correctionHistory[0].issues || []).map((iss, i) => (
                    <li key={i}>• {iss.message}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#211D35]/55">
                Active Warnings ({validation.warnings?.length || 0})
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#211D35]/80">
                {(validation.warnings || []).map((w, i) => (
                  <li key={i} className="rounded-xl bg-[#F8F7FF] p-2.5">
                    <strong className="uppercase text-[#9A5B00]">[{w.category}]</strong> {w.message}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {selectedNode === 'final_plan' && (
          <div className="space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F7C8C]">
                Final Output • Validated Summary
              </span>
              <h3 className="font-display mt-1 text-lg font-bold text-[#211D35]">
                Ready for Execution
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#211D35]/80">
                {validation.finalVerdict}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <InfoTile
                label="Budget Status"
                value={`${budget.utilizationPercent}% used (${formatINR(budget.remainingBudget)} left)`}
              />
              <InfoTile
                label="Schedule Status"
                value={`${workhorse.schedule?.length || 0} blocks • ${deterministicReport?.conflicts?.length || 0} conflicts`}
              />
              <InfoTile
                label="Unresolved Issues"
                value={`${validation.issues?.length || 0} blocking`}
              />
              <InfoTile
                label="Remaining Warnings"
                value={`${validation.warnings?.length || 0} advisories`}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoTile({ label, value }) {
  return (
    <div className="rounded-2xl bg-[#F8F7FF] p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-[#211D35]/55">{label}</p>
      <p className="font-display mt-1 text-sm font-bold text-[#211D35]">{value}</p>
    </div>
  );
}

function SummaryPill({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl border border-[#211D35]/10 bg-[#F8F7FF]/75 p-3.5">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 shrink-0" style={{ color }} />
        <span className="text-[11px] font-semibold text-[#211D35]/65">{label}</span>
      </div>
      <p className="font-display mt-1.5 text-base font-bold text-[#211D35]">{value}</p>
    </div>
  );
}
