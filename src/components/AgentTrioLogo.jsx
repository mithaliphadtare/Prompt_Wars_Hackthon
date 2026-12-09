import React from 'react';

/**
 * Custom three-node symbol representing Mastermind (Violet), Workhorse (Coral),
 * and Devil's Advocate (Amber) connected in a collaborative loop.
 */
export function AgentTrioLogo({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="trio-ring" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7655E8" />
          <stop offset="55%" stopColor="#FF6B81" />
          <stop offset="100%" stopColor="#65C9D7" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="#211D35" />
      {/* Connecting triangular network edges */}
      <path
        d="M20 10L10.5 27.5H29.5L20 10Z"
        stroke="url(#trio-ring)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Node 1: Mastermind (Violet) */}
      <circle cx="20" cy="10" r="4.2" fill="#7655E8" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Node 2: Workhorse (Coral) */}
      <circle cx="10.5" cy="27.5" r="4.2" fill="#FF6B81" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Node 3: Devil's Advocate (Amber) */}
      <circle cx="29.5" cy="27.5" r="4.2" fill="#FFB547" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
  );
}
