import React from 'react';
import { AgentTrioLogo } from './AgentTrioLogo';

export function Footer({ onNavigateSection, onVisitAsJudge }) {
  return (
    <footer className="no-print border-t border-[#211D35]/10 bg-white/80 py-10">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <AgentTrioLogo size={34} />
          <div>
            <p className="font-display text-sm font-bold text-[#211D35]">
              AGENT TRIO – AI Event Planner
            </p>
            <p className="text-xs text-[#211D35]/60">
              Mastermind • Workhorse • Devil&apos;s Advocate
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#211D35]/70">
          <button type="button" onClick={() => onNavigateSection('home')} className="hover:text-[#7655E8]">
            Home
          </button>
          <button type="button" onClick={() => onNavigateSection('agents')} className="hover:text-[#7655E8]">
            Meet the Agents
          </button>
          <button type="button" onClick={() => onNavigateSection('how-it-works')} className="hover:text-[#7655E8]">
            How It Works
          </button>
          <button type="button" onClick={() => onNavigateSection('features')} className="hover:text-[#7655E8]">
            Features
          </button>
          <button type="button" onClick={onVisitAsJudge} className="font-semibold text-[#7655E8] hover:underline">
            Judge Sample Mode
          </button>
        </div>
      </div>
    </footer>
  );
}
