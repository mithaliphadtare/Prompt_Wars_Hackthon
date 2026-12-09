import React, { useState } from 'react';
import { X, Lock, Mail, Sparkles, Info } from 'lucide-react';
import { AgentTrioLogo } from './AgentTrioLogo';

export function SignInModal({ isOpen, onClose, onSignIn, onVisitAsJudge }) {
  const [email, setEmail] = useState('organizer@agenttrio.dev');
  const [password, setPassword] = useState('demo-pass-2026');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password.trim() || password.length < 4) {
      setError('Please enter at least 4 characters for the demo password.');
      return;
    }
    setError('');
    onSignIn({ email: email.trim(), mode: 'ui-demo' });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#211D35]/45 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-[#7655E8]/20 bg-white p-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 rounded-xl p-2 text-[#211D35]/50 hover:bg-[#F8F7FF] hover:text-[#211D35]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <AgentTrioLogo size={40} />
          <div>
            <h2 id="signin-modal-title" className="font-display text-xl font-bold text-[#211D35]">
              Sign In to Agent Trio
            </h2>
            <p className="text-xs font-medium text-[#7655E8]">UI / Demo Session Preview</p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#FFB547]/40 bg-[#FFB547]/10 p-3 text-xs text-[#211D35]/85">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B96B00]" />
          <span>
            <strong>Demo Sign-In Notice:</strong> Authentication is simulated locally for hackathon
            preview—no external account or password verification is performed.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="signin-email" className="block text-xs font-semibold text-[#211D35]/80">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#211D35]/40" />
              <input
                id="signin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#211D35]/15 bg-[#F8F7FF]/60 py-2.5 pl-10 pr-4 text-sm text-[#211D35] outline-none focus:border-[#7655E8] focus:bg-white"
                placeholder="you@domain.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signin-password" className="block text-xs font-semibold text-[#211D35]/80">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#211D35]/40" />
              <input
                id="signin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#211D35]/15 bg-[#F8F7FF]/60 py-2.5 pl-10 pr-4 text-sm text-[#211D35] outline-none focus:border-[#7655E8] focus:bg-white"
                placeholder="Enter demo password"
              />
            </div>
          </div>

          {error && <p className="text-xs font-medium text-[#D9435B]">{error}</p>}

          <button
            type="submit"
            className="btn-primary-gradient w-full rounded-xl py-3 text-sm font-semibold"
          >
            Continue in Demo Session
          </button>
        </form>

        <div className="mt-4 border-t border-[#211D35]/10 pt-4 text-center">
          <button
            type="button"
            onClick={() => {
              onClose();
              onVisitAsJudge();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7655E8] hover:underline"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Or skip sign-in and Visit as Judge directly
          </button>
        </div>
      </div>
    </div>
  );
}
