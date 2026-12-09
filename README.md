# AGENT TRIO – AI Event Planner

**AGENT TRIO** is a full-stack multi-agent AI event planning web application where three specialized AI agents collaborate sequentially—backed by deterministic JavaScript validation and an automated correction loop—to transform an event brief into a conflict-free schedule, an INR budget plan, an interactive task checklist, and a risk audit.

---

## Multi-Agent Architecture

```text
User Brief ─▶ [1. MASTERMIND] ─▶ [2. WORKHORSE] ─▶ [3. DEVIL'S ADVOCATE + JS Validator]
                                       ▲                        │
                                       └── Correction Loop ─────┘ (max 2 revisions)
                                                                ▼
                                                          [FINAL PLAN]
```

### Agent Responsibilities

1. **MASTERMIND (`Violet #7655E8`) — Strategic Planner**
   - Interprets event type, date, guest count, INR budget ceiling, and custom requirements.
   - Breaks the event into 8–12 phased tasks (`Pre-Event`, `Setup`, `Execution`, `Wrap-Up`) with dependencies, durations, required resources, and a critical path.
2. **WORKHORSE (`Coral #FF6B81`) — Execution Specialist**
   - Transforms Mastermind's blueprint into a chronologically ordered 24-hour `HH:MM` schedule with team owners and physical resources.
   - Allocates the INR budget across 7 standard categories (`Venue`, `Food and refreshments`, `Marketing`, `Equipment`, `Logistics`, `Decorations`, `Miscellaneous`) strictly `<= totalBudget`.
   - Produces an actionable team checklist with priorities and deadlines, and applies targeted revisions when rejected by Devil's Advocate.
3. **DEVIL'S ADVOCATE (`Amber #FFB547`) — Risk Analyst & Validator**
   - Evaluates the plan alongside `server/validator.js` (deterministic budget arithmetic, time-inversion checks, shared-resource & owner overlap detection, and guest-capacity sanity).
   - Flags `NEEDS_REVISION`, `PASSED_WITH_WARNINGS`, or `PASSED`, triggering up to **2 correction loops** back to Workhorse before surfacing any remaining issues transparently.

### Key System Prompts (`server/prompts.js`)

All three agent system prompts and JSON contracts are inspectable directly in [server/prompts.js](server/prompts.js) and in the UI under **How It Works → Inspect Agent Prompts**:
- `MASTERMIND_SYSTEM_PROMPT`: Enforces structured strategic JSON (`eventName`, `eventObjective`, `eventDurationWindow`, `taskBreakdown`, `criticalPath`, `keyMilestones`).
- `WORKHORSE_SYSTEM_PROMPT`: Enforces structured execution JSON (`schedule`, 7-category `budgetAllocation` in INR `<= totalBudget`, non-overlapping resources/owners, `checklist`).
- `DEVILS_ADVOCATE_SYSTEM_PROMPT`: Enforces adversarial QA JSON (`validationStatus`, `issues`, `warnings`, `suggestedCorrections`, `finalVerdict`) bound to the deterministic JS pre-check report.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Framer Motion, Lucide React, Recharts
- **Backend:** Vercel-compatible Node.js serverless function (`api/plan.js`) streaming real-time NDJSON state events
- **AI Engine:** Google Gemini REST API (`x-goog-api-key` server-side header, 25s request timeout, retry/rate-limit handling), with transparent **Demo Mode** fallback when `GEMINI_API_KEY` is absent

---

## Local Setup & Environment Variables

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (optional—without `GEMINI_API_KEY`, the app runs in clearly labelled **Demo Mode**):
   ```bash
   cp .env.example .env
   ```
   Variables in `.env.example`:
   - `GEMINI_API_KEY` — Server-side Google Gemini API key (never prefixed with `VITE_` and never exposed to the browser)
   - `GEMINI_MODEL` — Optional model override (defaults to `gemini-3.5-flash-lite`)
3. Start local development server (runs both the React frontend and `/api/plan` middleware):
   ```bash
   npm run dev
   ```

---

## Testing & Production Build

Run the automated backend orchestration, deterministic validation, and 5-scenario test suite:
```bash
node --test tests/orchestrator.test.mjs
```

Build the production bundle:
```bash
npm run build
```

---

## Security Practices

- `.env` and `.env*.local` are excluded in `.gitignore`; `.env.example` contains placeholders only.
- `GEMINI_API_KEY` is read strictly on the server (`server/orchestrator.js`, `api/plan.js`, `vite.config.js`) and sent via the `x-goog-api-key` HTTP header (never in URLs, frontend bundles, or client logs).
- Demo Mode and Judge Sample Mode (`Sample Event – Demo Mode`) are always explicitly labelled and never presented as live Gemini output.

---

## Deploying to Vercel

1. Push this repository to GitHub (ensure `.env` is never committed).
2. Import the repository in **Vercel** (`vercel.json` is already configured with `outputDirectory: "dist"` and `api/*.js` maxDuration `60s`).
3. In Vercel **Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google Gemini API key
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite` (optional)
4. Click **Deploy**, then verify `GET https://<your-app>.vercel.app/api/plan` returns `{"ok":true,"mode":"live"}` and test generating an event plan.
