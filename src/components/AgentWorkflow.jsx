import React from 'react';
import { motion } from 'framer-motion';
import {
  BrainCircuit,
  Hammer,
  ShieldAlert,
  CheckCircle2,
  Loader2,
  Clock,
  RefreshCw,
  AlertTriangle,
  ArrowRight,
  Flag,
} from 'lucide-react';

const STATUS_BADGE = {
  pending: { label: 'Pending', bg: 'bg-[#211D35]/8 text-[#211D35]/60', Icon: Clock },
  processing: { label: 'Processing', bg: 'bg-[#7655E8]/15 text-[#7655E8]', Icon: Loader2 },
  revising: { label: 'Revising', bg: 'bg-[#FF6B81]/15 text-[#D9435B]', Icon: RefreshCw },
  needs_revision: { label: 'Rejected → Repair', bg: 'bg-[#FFB547]/25 text-[#9A5B00]', Icon: AlertTriangle },
  completed: { label: 'Completed', bg: 'bg-[#65C9D7]/22 text-[#0F7C8C]', Icon: CheckCircle2 },
  failed: { label: 'Failed', bg: 'bg-[#FF6B81]/20 text-[#D9435B]', Icon: AlertTriangle },
};

const NODE_META = [
  { key: 'mastermind', title: 'Mastermind', subtitle: 'Strategic Planner', color: '#7655E8', Icon: BrainCircuit },
  { key: 'workhorse', title: 'Workhorse', subtitle: 'Execution Specialist', color: '#FF6B81', Icon: Hammer },
  { key: 'devils_advocate', title: "Devil's Advocate", subtitle: 'Risk & Validator', color: '#FFB547', Icon: ShieldAlert },
  { key: 'final_plan', title: 'Final Plan', subtitle: 'Verified Output', color: '#65C9D7', Icon: Flag },
];

export function AgentWorkflow({
  agentStates,
  activityLogs,
  correctionLoopCount,
  pipelineMode,
  isRunning,
  error,
  onRetry,
  validationSummary,
}) {
  return (
    <section
      aria-label="Multi-agent collaboration workflow"
      className="no-print rounded-3xl border border-[#7655E8]/18 bg-white p-6 shadow-[0_18px_50px_-20px_rgba(33,29,53,0.14)] sm:p-8"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#211D35]/10 pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7655E8]/12 px-3 py-1 text-xs font-semibold text-[#7655E8]">
              Live Orchestration Graph
            </span>
            {pipelineMode && (
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                  pipelineMode === 'live'
                    ? 'bg-[#65C9D7]/20 text-[#0F7C8C]'
                    : 'bg-[#FFB547]/20 text-[#9A5B00]'
                }`}
              >
                {pipelineMode === 'live'
                  ? 'Live Gemini Execution'
                  : 'Demo Mode (Fallback – No API Key)'}
              </span>
            )}
            {correctionLoopCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B81]/12 px-3 py-1 text-xs font-semibold text-[#D9435B]">
                <RefreshCw className="h-3 w-3" />
                {correctionLoopCount} Correction Loop{correctionLoopCount > 1 ? 's' : ''} Executed
              </span>
            )}
          </div>
          <h3 className="font-display mt-2 text-xl font-bold text-[#211D35] sm:text-2xl">
            Mastermind → Workhorse → Devil&apos;s Advocate → Final Plan
          </h3>
        </div>

        {validationSummary && (
          <div
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold ${
              validationSummary === 'PASSED'
                ? 'bg-[#65C9D7]/20 text-[#0F7C8C]'
                : validationSummary === 'PASSED_WITH_WARNINGS'
                  ? 'bg-[#FFB547]/22 text-[#9A5B00]'
                  : 'bg-[#FF6B81]/18 text-[#D9435B]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            Validation: {validationSummary.replaceAll('_', ' ')}
          </div>
        )}
      </div>

      {/* 4-Node Workflow Visualization */}
      <div className="mt-7 grid gap-4 md:grid-cols-4">
        {NODE_META.map((node, index) => {
          const state = agentStates[node.key] || 'pending';
          const badge = STATUS_BADGE[state] || STATUS_BADGE.pending;
          const BadgeIcon = badge.Icon;
          const NodeIcon = node.Icon;
          const isActive = state === 'processing' || state === 'revising';

          return (
            <div key={node.key} className="relative flex items-stretch">
              <motion.div
                animate={isActive ? { scale: [1, 1.02, 1] } : { scale: 1 }}
                transition={isActive ? { duration: 1.4, repeat: Infinity } : {}}
                className={`flex w-full flex-col justify-between rounded-2xl border p-4 transition-all ${
                  isActive
                    ? 'border-[#7655E8] bg-[#F8F7FF] shadow-lg shadow-[#7655E8]/15'
                    : state === 'completed'
                      ? 'border-[#65C9D7]/50 bg-white'
                      : state === 'needs_revision'
                        ? 'border-[#FFB547] bg-[#FFB547]/8'
                        : 'border-[#211D35]/10 bg-[#F8F7FF]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                    style={{ backgroundColor: node.color }}
                  >
                    <NodeIcon className="h-5 w-5" />
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge.bg}`}
                  >
                    <BadgeIcon className={`h-3 w-3 ${isActive ? 'animate-spin' : ''}`} />
                    {badge.label}
                  </span>
                </div>

                <div className="mt-3">
                  <p className="font-display text-base font-bold text-[#211D35]">{node.title}</p>
                  <p className="text-xs text-[#211D35]/65">{node.subtitle}</p>
                </div>
              </motion.div>

              {/* Animated Connector Arrow on Desktop */}
              {index < NODE_META.length - 1 && (
                <div className="hidden items-center px-1 md:flex" aria-hidden="true">
                  <div className="relative flex items-center">
                    <div
                      className={`h-1 w-4 rounded-full transition-colors ${
                        state === 'completed' || isActive ? 'bg-workflow-gradient' : 'bg-[#211D35]/15'
                      }`}
                    />
                    <ArrowRight
                      className={`-ml-1 h-4 w-4 ${
                        state === 'completed' || isActive ? 'text-[#7655E8]' : 'text-[#211D35]/25'
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Error State with Retry */}
      {error && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#FF6B81]/40 bg-[#FF6B81]/8 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D9435B]" />
            <div>
              <p className="font-semibold text-[#211D35]">Agent Pipeline Interrupted</p>
              <p className="mt-1 text-sm text-[#211D35]/75">{error}</p>
            </div>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="btn-primary-gradient shrink-0 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Retry Orchestration
            </button>
          )}
        </div>
      )}

      {/* Real-Time Backend Activity Logs */}
      <div className="mt-6 rounded-2xl border border-[#211D35]/10 bg-[#F8F7FF] p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#211D35]/65">
            Agent Execution Log ({activityLogs.length} events)
          </span>
          {isRunning && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7655E8]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Streaming live backend state...
            </span>
          )}
        </div>

        <div className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-1">
          {activityLogs.length === 0 ? (
            <p className="text-xs text-[#211D35]/55">Waiting for pipeline events...</p>
          ) : (
            activityLogs.map((entry, idx) => {
              const agentColor =
                entry.agent === 'mastermind'
                  ? '#7655E8'
                  : entry.agent === 'workhorse'
                    ? '#FF6B81'
                    : entry.agent === 'devils_advocate'
                      ? '#B96B00'
                      : '#0F7C8C';

              return (
                <div
                  key={`${entry.timestamp}-${idx}`}
                  className="flex items-start gap-3 rounded-xl bg-white px-3.5 py-2.5 text-xs shadow-xs"
                >
                  <span
                    className="mt-0.5 shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white"
                    style={{ backgroundColor: agentColor }}
                  >
                    {entry.agent.replace('_', ' ')}
                  </span>
                  <span className="flex-1 leading-relaxed text-[#211D35]/85">{entry.message}</span>
                  {entry.attempt > 1 && (
                    <span className="shrink-0 rounded-full bg-[#FFB547]/20 px-2 py-0.5 text-[10px] font-semibold text-[#9A5B00]">
                      Pass {entry.attempt}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
