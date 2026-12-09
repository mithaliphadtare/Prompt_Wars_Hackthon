import React, { useState } from 'react';
import {
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  Code2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  MASTERMIND_SYSTEM_PROMPT,
  WORKHORSE_SYSTEM_PROMPT,
  DEVILS_ADVOCATE_SYSTEM_PROMPT,
} from '../../server/prompts';

const STEPS = [
  {
    num: '01',
    title: 'Event Brief Intake',
    desc: 'Enter your event type, date, INR budget, guest count, and special requirements with live validation.',
    color: '#7655E8',
  },
  {
    num: '02',
    title: 'Mastermind Blueprint',
    desc: 'Agent 1 outputs a structured JSON objective, phased task breakdown, dependencies, and critical path.',
    color: '#7655E8',
  },
  {
    num: '03',
    title: 'Workhorse Execution',
    desc: 'Agent 2 turns the blueprint into a timed run-of-show, 7-category INR budget, and accountable checklist.',
    color: '#FF6B81',
  },
  {
    num: '04',
    title: 'Audit & Auto-Correction',
    desc: "Deterministic JS checks + Devil's Advocate catch overruns or overlaps and loop back to Workhorse (up to 2x).",
    color: '#FFB547',
  },
];

export function HowItWorksSection({ onStartPlanning }) {
  const [showPrompts, setShowPrompts] = useState(false);

  return (
    <section id="how-it-works" className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-[#7655E8]/15 bg-white p-8 shadow-[0_20px_60px_-24px_rgba(118,85,232,0.22)] sm:p-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#65C9D7]/15 px-3.5 py-1 text-xs font-semibold text-[#0F7C8C]">
                <RefreshCw className="h-3.5 w-3.5" />
                Sequential Multi-Agent Pipeline + Correction Loop
              </span>
              <h2 className="font-display mt-4 text-3xl font-bold text-[#211D35] sm:text-4xl">
                How the <span className="text-gradient-violet-coral">Collaboration Loop</span> Works
              </h2>
              <p className="mt-3 text-base text-[#211D35]/70">
                Every plan passes through structured JSON contracts and deterministic JavaScript
                math & conflict verification before reaching your dashboard.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowPrompts((p) => !p)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#211D35]/12 bg-[#F8F7FF] px-4 py-2.5 text-sm font-semibold text-[#211D35] transition hover:border-[#7655E8]/40 hover:text-[#7655E8]"
              >
                <Code2 className="h-4 w-4 text-[#7655E8]" />
                Inspect Agent Prompts
                {showPrompts ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onStartPlanning}
                className="btn-primary-gradient inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Try the Pipeline
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 4-Stage Pipeline */}
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <div
                key={step.num}
                className="relative rounded-2xl border border-[#211D35]/8 bg-[#F8F7FF]/80 p-5 transition hover:bg-white hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-display inline-flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-white"
                    style={{ backgroundColor: step.color }}
                  >
                    {step.num}
                  </span>
                  {i < STEPS.length - 1 && (
                    <ArrowRight className="hidden h-4 w-4 text-[#211D35]/30 lg:block" />
                  )}
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-[#211D35]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#211D35]/70">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* Visual Correction Banner */}
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#7655E8]/10 via-[#FF6B81]/10 to-[#65C9D7]/15 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#7655E8]" />
              <p className="text-sm text-[#211D35]/85">
                <strong>Zero blind trust in AI arithmetic:</strong> Deterministic JavaScript checks
                always verify INR category sums and time/resource collisions independently of the
                LLM.
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#7655E8] shadow-sm">
              Max 2 Revision Loops
            </span>
          </div>

          {/* Inspectable System Prompts */}
          {showPrompts && (
            <div className="mt-8 grid gap-4 border-t border-[#211D35]/10 pt-8 lg:grid-cols-3">
              {[
                { title: '1. Mastermind System Prompt', color: '#7655E8', prompt: MASTERMIND_SYSTEM_PROMPT },
                { title: '2. Workhorse System Prompt', color: '#FF6B81', prompt: WORKHORSE_SYSTEM_PROMPT },
                { title: "3. Devil's Advocate System Prompt", color: '#B96B00', prompt: DEVILS_ADVOCATE_SYSTEM_PROMPT },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col rounded-2xl border border-[#211D35]/10 bg-[#F8F7FF] p-4"
                >
                  <span className="font-display text-sm font-bold" style={{ color: item.color }}>
                    {item.title}
                  </span>
                  <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-white p-3 font-mono text-[11px] leading-relaxed text-[#211D35]/80">
                    {item.prompt}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
