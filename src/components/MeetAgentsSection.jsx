import React from 'react';
import { motion } from 'framer-motion';
import { BrainCircuit, Hammer, ShieldAlert, Check } from 'lucide-react';

const AGENTS = [
  {
    id: 'mastermind',
    step: 'AGENT 01',
    name: 'MASTERMIND',
    role: 'Strategic Planner',
    accentColor: '#7655E8',
    softBg: 'bg-[#7655E8]/8',
    badgeClass: 'bg-[#7655E8]/12 text-[#7655E8]',
    borderAccent: 'hover:border-[#7655E8]/50',
    iconBg: 'bg-[#7655E8] text-white shadow-[#7655E8]/30',
    Icon: BrainCircuit,
    statusText: 'Blueprint Architect • Ready',
    description:
      'Turns raw event goals and constraints into a dependency-aware strategic plan before a single rupee is allocated.',
    responsibilities: [
      'Understand event requirements & audience expectations',
      'Break the event into phased, smaller tasks',
      'Identify strict task dependencies & critical path',
      'Establish a logical execution sequence',
      'Create an initial strategic task blueprint',
    ],
  },
  {
    id: 'workhorse',
    step: 'AGENT 02',
    name: 'WORKHORSE',
    role: 'Execution Specialist',
    accentColor: '#FF6B81',
    softBg: 'bg-[#FF6B81]/8',
    badgeClass: 'bg-[#FF6B81]/12 text-[#D9435B]',
    borderAccent: 'hover:border-[#FF6B81]/50',
    iconBg: 'bg-[#FF6B81] text-white shadow-[#FF6B81]/30',
    Icon: Hammer,
    statusText: 'Operations Builder • Ready',
    description:
      'Converts strategy into clock-accurate schedules, balanced INR category budgets, and accountable team checklists.',
    responsibilities: [
      "Process Mastermind's strategic task blueprint",
      'Generate a detailed timed event schedule',
      'Allocate INR budget across 7 expense categories',
      'Generate a complete actionable event checklist',
      'Assign task priorities & team ownership',
    ],
  },
  {
    id: 'devils_advocate',
    step: 'AGENT 03',
    name: "DEVIL'S ADVOCATE",
    role: 'Risk Analyst & Validator',
    accentColor: '#FFB547',
    softBg: 'bg-[#FFB547]/10',
    badgeClass: 'bg-[#FFB547]/20 text-[#9A5B00]',
    borderAccent: 'hover:border-[#FFB547]/60',
    iconBg: 'bg-[#FFB547] text-[#211D35] shadow-[#FFB547]/35',
    Icon: ShieldAlert,
    statusText: 'Adversarial Auditor • Active',
    description:
      'Stress-tests every schedule slot, resource booking, and rupee total—rejecting flawed plans back to Workhorse for correction.',
    responsibilities: [
      'Identify schedule & shared-resource conflicts',
      'Detect INR budget overruns deterministically',
      'Catch missing safety, AV, or prep tasks',
      'Check unrealistic timings & transition gaps',
      'Return rejected work for up to 2 correction loops',
    ],
  },
];

export function MeetAgentsSection() {
  return (
    <section id="agents" className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full bg-[#7655E8]/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-[#7655E8]">
            Specialized AI Architecture
          </span>
          <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-[#211D35] sm:text-5xl">
            Meet the <span className="text-gradient-violet-coral">Three AI Agents</span>
          </h2>
          <p className="mt-4 text-base text-[#211D35]/70 sm:text-lg">
            Instead of one monolithic prompt guessing everything at once, three specialized roles
            plan, execute, and adversarially audit each other.
          </p>
        </div>

        <div className="mt-14 grid gap-7 lg:grid-cols-3">
          {AGENTS.map((agent, index) => {
            const IconComponent = agent.Icon;
            return (
              <motion.article
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.1 }}
                whileHover={{ y: -6 }}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#211D35]/10 bg-white p-7 shadow-[0_14px_40px_-16px_rgba(33,29,53,0.12)] transition-all ${agent.borderAccent}`}
              >
                {/* Top colored accent bar */}
                <div
                  className="absolute inset-x-0 top-0 h-1.5"
                  style={{ backgroundColor: agent.accentColor }}
                />

                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold tracking-widest text-[#211D35]/50">
                      {agent.step}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${agent.badgeClass}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: agent.accentColor }}
                      />
                      {agent.statusText}
                    </span>
                  </div>

                  <div className="mt-6 flex items-center gap-4">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg transition-transform duration-300 group-hover:scale-105 ${agent.iconBg}`}
                    >
                      <IconComponent className="h-7 w-7" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#211D35]">
                        {agent.name}
                      </h3>
                      <p className="text-sm font-semibold" style={{ color: agent.accentColor === '#FFB547' ? '#B96B00' : agent.accentColor }}>
                        {agent.role}
                      </p>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-[#211D35]/75">
                    {agent.description}
                  </p>

                  <div className={`mt-6 rounded-2xl p-4 ${agent.softBg}`}>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#211D35]/60">
                      Core Responsibilities
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {agent.responsibilities.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-[#211D35]/85">
                          <span
                            className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-white"
                            style={{ backgroundColor: agent.accentColor }}
                          >
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
