import React, { useState } from 'react';
import { Menu, X, Sparkles, LogIn, UserCheck, Compass } from 'lucide-react';
import { AgentTrioLogo } from './AgentTrioLogo';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'agents', label: 'Meet the Agents' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'features', label: 'Features' },
];

export function Navbar({
  activeView,
  onNavigateSection,
  onOpenSignIn,
  onVisitAsJudge,
  signedInUser,
  onSignOut,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (sectionId) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="no-print sticky top-3 z-50 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <nav
        aria-label="Primary navigation"
        className="glass-surface rounded-2xl px-4 py-3 shadow-[0_12px_36px_-12px_rgba(33,29,53,0.12)] sm:px-6"
      >
        <div className="flex items-center justify-between gap-4">
          {/* Left: Logo */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-3 text-left transition-opacity hover:opacity-90 focus:outline-none"
          >
            <AgentTrioLogo size={38} />
            <div>
              <span className="font-display block text-base font-bold tracking-tight text-[#211D35] sm:text-lg">
                AGENT TRIO
              </span>
              <span className="block text-[11px] font-medium tracking-wide text-[#7655E8]">
                AI EVENT PLANNER
              </span>
            </div>
          </button>

          {/* Center: Desktop Nav Links */}
          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-[#211D35]/80 transition-colors hover:bg-[#7655E8]/10 hover:text-[#7655E8]"
              >
                {item.label}
              </button>
            ))}
            {activeView === 'workspace' && (
              <button
                type="button"
                onClick={() => handleLinkClick('planner-workspace')}
                className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-[#7655E8]/10 px-3.5 py-2 text-sm font-semibold text-[#7655E8]"
              >
                <Compass className="h-4 w-4" />
                Planner
              </button>
            )}
          </div>

          {/* Right: Actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            {signedInUser ? (
              <div className="flex items-center gap-2 rounded-xl border border-[#7655E8]/20 bg-[#F8F7FF] px-3 py-1.5 text-xs font-medium text-[#211D35]">
                <UserCheck className="h-3.5 w-3.5 text-[#7655E8]" />
                <span className="max-w-[130px] truncate">{signedInUser.email}</span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="ml-1 text-[#FF6B81] hover:underline"
                >
                  Exit
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenSignIn}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#211D35]/12 bg-white px-4 py-2 text-sm font-semibold text-[#211D35] transition hover:border-[#7655E8]/40 hover:text-[#7655E8]"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={onVisitAsJudge}
              className="btn-primary-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
            >
              <Sparkles className="h-4 w-4" />
              Visit as Judge
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#211D35]/10 bg-white text-[#211D35] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="mt-3 border-t border-[#211D35]/10 pt-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#211D35] hover:bg-[#7655E8]/10 hover:text-[#7655E8]"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-2 border-t border-[#211D35]/10 pt-3">
              {signedInUser ? (
                <div className="flex items-center justify-between rounded-xl bg-[#F8F7FF] px-3 py-2 text-xs font-medium">
                  <span>Signed in (Demo): {signedInUser.email}</span>
                  <button type="button" onClick={onSignOut} className="text-[#FF6B81]">
                    Sign out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSignIn();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#211D35]/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#211D35]"
                >
                  <LogIn className="h-4 w-4" />
                  Sign In
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onVisitAsJudge();
                }}
                className="btn-primary-gradient inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                <Sparkles className="h-4 w-4" />
                Visit as Judge
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
