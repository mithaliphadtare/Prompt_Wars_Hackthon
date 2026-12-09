import React from 'react';
import {
  PieChart,
  ListChecks,
  ShieldCheck,
  Clock,
  Printer,
  Lock,
  Sparkles,
} from 'lucide-react';

export function FeaturesSection({ onStartPlanning, onVisitAsJudge }) {
  return (
    <section id="features" className="relative pb-24 pt-10 sm:pt-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#FF6B81]/12 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#D9435B]">
              Built for Real Execution
            </span>
            <h2 className="font-display mt-3 text-3xl font-bold text-[#211D35] sm:text-4xl">
              Everything Organizers Need in <span className="text-gradient-heading">One Workspace</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#211D35]/70">
            Not just a chat response—every agent collaboration compiles into an interactive
            schedule, live INR chart, trackable checklist, and risk audit.
          </p>
        </div>

        {/* Asymmetric Bento Grid (avoids repetitive equal cards) */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Large Feature Spotlight */}
          <div className="gradient-border-card flex flex-col justify-between p-8 shadow-sm lg:col-span-7">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7655E8]/12 text-[#7655E8]">
                <PieChart className="h-6 w-6" />
              </div>
              <h3 className="font-display mt-5 text-2xl font-bold text-[#211D35]">
                Deterministic INR Budget Guardrails
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#211D35]/75">
                Workhorse allocates funds across Venue, Food & Refreshments, Marketing, Equipment,
                Logistics, Decorations, and Miscellaneous. Every calculation is verified by
                JavaScript so allocations never silently exceed your total INR ceiling.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {['Venue', 'Food & Refreshments', 'Equipment', 'Marketing', 'Logistics', 'Contingency'].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#F8F7FF] px-3 py-1 text-xs font-medium text-[#211D35]/80"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>
          </div>

          {/* Right Stacked Bento */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#211D35]/10 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF6B81]/12 text-[#FF6B81]">
                  <Clock className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#211D35]">
                  Overlap & Resource Conflict Detection
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#211D35]/70">
                Catches double-booked halls, AV equipment collisions, and simultaneous owner
                assignments before event day.
              </p>
            </div>

            <div className="rounded-3xl border border-[#211D35]/10 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFB547]/20 text-[#9A5B00]">
                  <ListChecks className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#211D35]">
                  Interactive Team Checklist
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#211D35]/70">
                Check off tasks in real time with priority tags, role owners, deadlines, and live
                completion tracking.
              </p>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="rounded-3xl border border-[#211D35]/10 bg-white p-6 shadow-sm lg:col-span-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#65C9D7]/20 text-[#0F7C8C]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-bold text-[#211D35]">
              Honest Live vs Demo Mode
            </h3>
            <p className="mt-2 text-sm text-[#211D35]/70">
              Calls Gemini securely via serverless API when configured, and switches to clearly
              labelled Demo Mode when no API key is present.
            </p>
          </div>

          <div className="rounded-3xl border border-[#211D35]/10 bg-white p-6 shadow-sm lg:col-span-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7655E8]/12 text-[#7655E8]">
              <Printer className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-bold text-[#211D35]">
              Print & Export Ready
            </h3>
            <p className="mt-2 text-sm text-[#211D35]/70">
              Print your complete event plan as a clean PDF brief or export a structured Markdown
              handbook in one click.
            </p>
          </div>

          <div className="bg-workflow-gradient flex flex-col justify-between rounded-3xl p-6 text-white shadow-lg lg:col-span-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/85">
                <Lock className="h-3.5 w-3.5" />
                Zero-Friction Evaluation
              </div>
              <h3 className="font-display mt-3 text-xl font-bold">
                Ready to see the Trio collaborate?
              </h3>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onStartPlanning}
                className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#211D35] transition hover:bg-white/90"
              >
                Plan Custom Event
              </button>
              <button
                type="button"
                onClick={onVisitAsJudge}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#211D35]/85 px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#211D35]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FFB547]" />
                Judge Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
