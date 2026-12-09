import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

const FLOATING_SIGNALS = [
  {
    label: 'Planning...',
    dotColor: '#7655E8',
    position: 'left-2 top-6 sm:left-4 sm:top-8',
    delay: 0,
  },
  {
    label: 'Budget Verified',
    dotColor: '#65C9D7',
    position: 'right-2 top-10 sm:right-3 sm:top-12',
    delay: 0.7,
  },
  {
    label: 'Risks Detected',
    dotColor: '#FFB547',
    position: 'left-1 bottom-12 sm:left-3 sm:bottom-14',
    delay: 1.3,
  },
  {
    label: 'Plan Optimized',
    dotColor: '#FF6B81',
    position: 'right-2 bottom-6 sm:right-4 sm:bottom-8',
    delay: 1.9,
  },
];

export function HeroSection({ onStartPlanning, onVisitAsJudge }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="home"
      className="relative overflow-hidden pb-20 pt-10 sm:pt-16 lg:pb-28 lg:pt-20"
    >
      {/* Background: soft lavender radial wash, subtle ambient violet/coral light & fine grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 20% 10%, rgba(118, 85, 232, 0.11), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 25%, rgba(255, 107, 129, 0.10), transparent 65%), radial-gradient(ellipse 60% 50% at 65% 85%, rgba(101, 201, 215, 0.10), transparent 60%)',
        }}
      />
      <div aria-hidden="true" className="bg-hack-grid pointer-events-none absolute inset-0 opacity-55" />

      {/* Faint geometric accents */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [0, -10, 0], rotate: [0, 8, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
        className="pointer-events-none absolute left-[5%] top-20 hidden h-12 w-12 rounded-2xl border border-[#7655E8]/25 bg-white/45 backdrop-blur-sm lg:block"
      />
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [0, 12, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-14 left-[44%] hidden h-8 w-8 rounded-full border border-[#FF6B81]/30 bg-[#FF6B81]/10 lg:block"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* LEFT SIDE: Editorial SaaS Copy & Animated Gradient Headline */}
          <div className="lg:col-span-6 xl:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#7655E8]/20 bg-white/85 px-4 py-1.5 shadow-xs backdrop-blur-sm"
            >
              <span className="h-2 w-2 rounded-full bg-[#7655E8]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7655E8]">
                INTELLIGENT MULTI-AGENT EVENT ORCHESTRATION
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="font-display mt-7 text-5xl font-bold leading-[1.02] tracking-tight text-[#211D35] sm:text-6xl lg:text-[4.65rem]"
            >
              <span className="block">
                Plan{' '}
                <span className="text-gradient-animated">Smarter.</span>
              </span>
              <span className="mt-1.5 block">
                Execute{' '}
                <span className="text-gradient-animated">Better.</span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mt-6 max-w-xl text-lg leading-relaxed text-[#211D35]/75 sm:text-xl"
            >
              Three intelligent AI agents. One coordinated workflow. From your first event idea to
              a validated execution plan.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={onStartPlanning}
                className="btn-primary-gradient inline-flex items-center gap-2.5 rounded-2xl px-8 py-4 text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7655E8]"
              >
                <span>Start Planning</span>
                <ArrowRight className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={onVisitAsJudge}
                className="inline-flex items-center gap-2.5 rounded-2xl border border-[#7655E8]/25 bg-white/95 px-7 py-4 text-base font-semibold text-[#211D35] shadow-sm transition hover:-translate-y-0.5 hover:border-[#7655E8]/55 hover:text-[#7655E8] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7655E8]"
              >
                <Sparkles className="h-5 w-5 text-[#7655E8]" />
                <span>Explore the Experience</span>
              </button>
            </motion.div>

            {/* Three Compact Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.34 }}
              className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[#211D35]/8 pt-6 text-sm font-medium text-[#211D35]/75"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#7655E8]" />
                <span>Intelligent Planning</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#65C9D7]" />
                <span>Automated Validation</span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-[#FF6B81]" />
                <span>Self-Correction Loop</span>
              </div>
            </motion.div>
          </div>

          {/* RIGHT SIDE: Abstract AI Orchestration Visualization */}
          <div className="relative lg:col-span-6 xl:col-span-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.15 }}
              className="relative mx-auto flex h-[370px] w-full max-w-[440px] items-center justify-center sm:h-[430px]"
            >
              {/* Soft blurred ambient glow behind central orb */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-64 w-64 rounded-full opacity-65 blur-3xl sm:h-72 sm:w-72"
                style={{
                  background:
                    'radial-gradient(circle, rgba(118,85,232,0.34) 0%, rgba(255,107,129,0.24) 48%, rgba(101,201,215,0.22) 100%)',
                }}
              />

              {/* Subtle floating SVG orbital network + animated light pulses */}
              <motion.div
                animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
                transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative h-full w-full"
              >
                <svg
                  viewBox="0 0 400 400"
                  className="h-full w-full overflow-visible"
                  role="img"
                  aria-label="Abstract three-agent orchestration network around central intelligence orb"
                >
                  <defs>
                    <radialGradient id="hero-orb-core" cx="42%" cy="38%" r="65%">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="45%" stopColor="#B8A6FF" />
                      <stop offset="80%" stopColor="#7655E8" />
                      <stop offset="100%" stopColor="#4E34B8" />
                    </radialGradient>
                    <linearGradient id="hero-edge-1" x1="200" y1="74" x2="92" y2="278" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#7655E8" />
                      <stop offset="100%" stopColor="#FF6B81" />
                    </linearGradient>
                    <linearGradient id="hero-edge-2" x1="92" y1="278" x2="308" y2="278" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FF6B81" />
                      <stop offset="100%" stopColor="#FFB547" />
                    </linearGradient>
                    <linearGradient id="hero-edge-3" x1="308" y1="278" x2="200" y2="74" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FFB547" />
                      <stop offset="100%" stopColor="#7655E8" />
                    </linearGradient>
                    <filter id="hero-soft-glow" x="-30%" y="-30%" width="160%" height="160%">
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Outer & inner delicate orbital rings */}
                  <circle
                    cx="200"
                    cy="200"
                    r="142"
                    fill="none"
                    stroke="#7655E8"
                    strokeOpacity="0.14"
                    strokeWidth="1.25"
                    strokeDasharray="6 8"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r="98"
                    fill="none"
                    stroke="#65C9D7"
                    strokeOpacity="0.25"
                    strokeWidth="1.25"
                  />

                  {/* Connecting triangular pathways between the 3 nodes */}
                  <path
                    id="orbit-path-1"
                    d="M 200 74 Q 124 162 92 278"
                    fill="none"
                    stroke="url(#hero-edge-1)"
                    strokeWidth="2"
                    strokeOpacity="0.5"
                  />
                  <path
                    id="orbit-path-2"
                    d="M 92 278 Q 200 322 308 278"
                    fill="none"
                    stroke="url(#hero-edge-2)"
                    strokeWidth="2"
                    strokeOpacity="0.5"
                  />
                  <path
                    id="orbit-path-3"
                    d="M 308 278 Q 276 162 200 74"
                    fill="none"
                    stroke="url(#hero-edge-3)"
                    strokeWidth="2"
                    strokeOpacity="0.5"
                  />

                  {/* Radial spoke lines linking each agent node to the central intelligence orb */}
                  <line x1="200" y1="74" x2="200" y2="200" stroke="#7655E8" strokeOpacity="0.32" strokeWidth="1.75" strokeDasharray="4 4" />
                  <line x1="92" y1="278" x2="200" y2="200" stroke="#FF6B81" strokeOpacity="0.32" strokeWidth="1.75" strokeDasharray="4 4" />
                  <line x1="308" y1="278" x2="200" y2="200" stroke="#FFB547" strokeOpacity="0.38" strokeWidth="1.75" strokeDasharray="4 4" />

                  {/* Flowing light pulses along the connections */}
                  {!prefersReducedMotion && (
                    <>
                      <circle r="4.5" fill="#7655E8" filter="url(#hero-soft-glow)">
                        <animateMotion dur="3.4s" repeatCount="indefinite" path="M 200 74 Q 124 162 92 278" />
                      </circle>
                      <circle r="4.5" fill="#FF6B81" filter="url(#hero-soft-glow)">
                        <animateMotion dur="3.4s" begin="1.1s" repeatCount="indefinite" path="M 92 278 Q 200 322 308 278" />
                      </circle>
                      <circle r="4.5" fill="#FFB547" filter="url(#hero-soft-glow)">
                        <animateMotion dur="3.4s" begin="2.2s" repeatCount="indefinite" path="M 308 278 Q 276 162 200 74" />
                      </circle>
                      <circle r="3.5" fill="#65C9D7">
                        <animateMotion dur="2.6s" repeatCount="indefinite" path="M 200 74 L 200 200" />
                      </circle>
                      <circle r="3.5" fill="#65C9D7">
                        <animateMotion dur="2.6s" begin="0.9s" repeatCount="indefinite" path="M 92 278 L 200 200" />
                      </circle>
                      <circle r="3.5" fill="#65C9D7">
                        <animateMotion dur="2.6s" begin="1.8s" repeatCount="indefinite" path="M 308 278 L 200 200" />
                      </circle>
                    </>
                  )}

                  {/* Central Intelligence Orb */}
                  <circle cx="200" cy="200" r="52" fill="#FFFFFF" fillOpacity="0.72" stroke="#7655E8" strokeOpacity="0.22" strokeWidth="1.5" />
                  <circle cx="200" cy="200" r="38" fill="url(#hero-orb-core)" filter="url(#hero-soft-glow)" />
                  <circle cx="200" cy="200" r="22" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.25" />
                  <circle cx="200" cy="200" r="5" fill="#65C9D7" />

                  {/* Node 1: Top – Violet (Mastermind) */}
                  <g>
                    <circle cx="200" cy="74" r="21" fill="#FFFFFF" stroke="#7655E8" strokeWidth="2.5" />
                    <circle cx="200" cy="74" r="10" fill="#7655E8" />
                  </g>

                  {/* Node 2: Bottom Left – Coral (Workhorse) */}
                  <g>
                    <circle cx="92" cy="278" r="21" fill="#FFFFFF" stroke="#FF6B81" strokeWidth="2.5" />
                    <circle cx="92" cy="278" r="10" fill="#FF6B81" />
                  </g>

                  {/* Node 3: Bottom Right – Amber (Devil's Advocate) */}
                  <g>
                    <circle cx="308" cy="278" r="21" fill="#FFFFFF" stroke="#FFB547" strokeWidth="2.5" />
                    <circle cx="308" cy="278" r="10" fill="#FFB547" />
                  </g>
                </svg>

                {/* Floating Translucent UI Status Signals */}
                {FLOATING_SIGNALS.map((sig) => (
                  <motion.div
                    key={sig.label}
                    animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
                    transition={{
                      duration: 4.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: sig.delay,
                    }}
                    className={`glass-surface absolute ${sig.position} flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#211D35] shadow-[0_10px_28px_-10px_rgba(33,29,53,0.18)]`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: sig.dotColor }}
                    />
                    <span>{sig.label}</span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
