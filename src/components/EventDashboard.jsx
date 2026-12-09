import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import {
  LayoutDashboard,
  CalendarClock,
  PieChart as PieChartIcon,
  ListChecks,
  ShieldAlert,
  Printer,
  Download,
  RotateCcw,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  CheckSquare,
  Square,
  Users,
  Calendar,
  IndianRupee,
  Sparkles,
} from 'lucide-react';
import { formatINR, formatEventDate, formatTime12h, downloadEventPlanMarkdown } from '../utils/formatters';

const CHART_COLORS = [
  '#7655E8',
  '#FF6B81',
  '#FFB547',
  '#65C9D7',
  '#9E84F2',
  '#FF92A2',
  '#4B4466',
];

const TABS = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'schedule', label: 'Event Schedule', Icon: CalendarClock },
  { id: 'budget', label: 'Budget Breakdown', Icon: PieChartIcon },
  { id: 'checklist', label: 'Task Checklist', Icon: ListChecks },
  { id: 'risk', label: 'Risk Analysis', Icon: ShieldAlert },
];

export function EventDashboard({
  planResult,
  completedTaskIds,
  onToggleTask,
  onEditAndRegenerate,
  onResetNewEvent,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  const { eventInput, mastermind, workhorse, validation, correctionHistory, mode, isJudgeSample } =
    planResult;

  const budget = workhorse.budgetAllocation;
  const checklist = workhorse.checklist || [];
  const completedSet = useMemo(() => new Set(completedTaskIds), [completedTaskIds]);
  const completedCount = checklist.filter((item) => completedSet.has(item.id)).length;
  const checklistProgress =
    checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  const filteredChecklist = useMemo(() => {
    if (priorityFilter === 'ALL') return checklist;
    if (priorityFilter === 'PENDING') return checklist.filter((t) => !completedSet.has(t.id));
    return checklist.filter((t) => t.priority?.toUpperCase() === priorityFilter);
  }, [checklist, priorityFilter, completedSet]);

  const chartData = (budget.categories || []).map((c) => ({
    name: c.category,
    value: c.amount,
    rationale: c.rationale,
  }));

  const statusTone =
    validation.validationStatus === 'PASSED'
      ? { bg: 'bg-[#65C9D7]/20', text: 'text-[#0F7C8C]', label: 'Passed All Checks' }
      : validation.validationStatus === 'PASSED_WITH_WARNINGS'
        ? { bg: 'bg-[#FFB547]/22', text: 'text-[#9A5B00]', label: 'Passed with Warnings' }
        : { bg: 'bg-[#FF6B81]/18', text: 'text-[#D9435B]', label: 'Needs Attention' };

  return (
    <section aria-label="Generated event planning dashboard" className="space-y-6">
      {/* Mode Indicator & Action Bar */}
      <div className="print-card flex flex-col justify-between gap-4 rounded-3xl border border-[#7655E8]/18 bg-white p-6 shadow-sm lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {isJudgeSample ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFB547]/25 px-3 py-1 text-xs font-bold text-[#9A5B00]">
                <Sparkles className="h-3.5 w-3.5" />
                Sample Event – Demo Mode
              </span>
            ) : mode === 'demo' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFB547]/22 px-3 py-1 text-xs font-bold text-[#9A5B00]">
                Demo Mode (No GEMINI_API_KEY configured)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#65C9D7]/22 px-3 py-1 text-xs font-bold text-[#0F7C8C]">
                Live Gemini Multi-Agent Output
              </span>
            )}
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${statusTone.bg} ${statusTone.text}`}>
              {statusTone.label}
            </span>
          </div>

          <h2 className="font-display mt-2.5 text-2xl font-bold text-[#211D35] sm:text-3xl">
            {mastermind.eventName}
          </h2>
          <p className="mt-1 text-sm text-[#211D35]/70">
            {eventInput.eventType} • {formatEventDate(eventInput.eventDate)} • {eventInput.guestCount} Guests
          </p>
        </div>

        {/* Action Buttons */}
        <div className="no-print flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onEditAndRegenerate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#7655E8]/25 bg-[#F8F7FF] px-3.5 py-2 text-xs font-semibold text-[#7655E8] transition hover:bg-[#7655E8]/12"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Edit & Regenerate
          </button>
          <button
            type="button"
            onClick={() => downloadEventPlanMarkdown(planResult, completedTaskIds)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#211D35]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#211D35] transition hover:border-[#7655E8]/40"
          >
            <Download className="h-3.5 w-3.5" />
            Export Brief (.md)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#211D35]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#211D35] transition hover:border-[#7655E8]/40"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
          <button
            type="button"
            onClick={onResetNewEvent}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#211D35] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#211D35]/90"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Event
          </button>
        </div>
      </div>

      {/* Dashboard Navigation Tabs */}
      <div className="no-print flex flex-wrap gap-2 rounded-2xl border border-[#211D35]/10 bg-white p-2 shadow-xs">
        {TABS.map((tab) => {
          const Icon = tab.Icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${
                active
                  ? 'bg-[#7655E8] text-white shadow-md shadow-[#7655E8]/25'
                  : 'text-[#211D35]/75 hover:bg-[#F8F7FF] hover:text-[#7655E8]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.id === 'checklist' && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-[#7655E8]/10 text-[#7655E8]'
                  }`}
                >
                  {completedCount}/{checklist.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Screen Tab Panels (hidden when printing so full handbook prints cleanly) */}
      <div className="no-print">
      {/* TAB A: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Total Budget"
              value={formatINR(budget.totalBudget)}
              sub={`Event Date: ${formatEventDate(eventInput.eventDate)}`}
              icon={IndianRupee}
              accent="#7655E8"
            />
            <MetricCard
              label="Planned Expenditure"
              value={formatINR(budget.plannedExpenditure)}
              sub={`${budget.utilizationPercent}% of total budget`}
              icon={PieChartIcon}
              accent="#FF6B81"
            />
            <MetricCard
              label="Remaining Budget"
              value={formatINR(budget.remainingBudget)}
              sub={budget.remainingBudget >= 0 ? 'Contingency cushion intact' : 'Over budget alert'}
              icon={CheckCircle2}
              accent="#0F7C8C"
            />
            <MetricCard
              label="Guests & Status"
              value={`${eventInput.guestCount} Guests`}
              sub={statusTone.label}
              icon={Users}
              accent="#B96B00"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-[#211D35]/10 bg-white p-6 shadow-sm lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-[#211D35]">
                Mastermind Strategic Objective
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#211D35]/80">
                {mastermind.eventObjective}
              </p>

              <div className="mt-5 rounded-2xl bg-[#F8F7FF] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#7655E8]">
                  Execution Strategy
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#211D35]/80">
                  {mastermind.executionStrategy}
                </p>
              </div>

              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#211D35]/60">
                  Key Milestones
                </p>
                <ul className="mt-2.5 space-y-2">
                  {(mastermind.keyMilestones || []).map((m) => (
                    <li key={m} className="flex items-center gap-2.5 text-sm text-[#211D35]/85">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7655E8]" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-3xl border border-[#211D35]/10 bg-white p-6 shadow-sm lg:col-span-5">
              <h3 className="font-display text-lg font-bold text-[#211D35]">
                Strategic Task Breakdown ({mastermind.taskBreakdown?.length || 0})
              </h3>
              <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
                {(mastermind.taskBreakdown || []).map((t) => (
                  <div key={t.id} className="rounded-2xl border border-[#211D35]/8 bg-[#F8F7FF]/70 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#7655E8]">{t.id} • {t.phase}</span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#211D35]/75 shadow-2xs">
                        {t.priority}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#211D35]">{t.title}</p>
                    {t.dependencies?.length > 0 && (
                      <p className="mt-1 text-[11px] text-[#211D35]/60">
                        Depends on: {t.dependencies.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB B: EVENT SCHEDULE */}
      {activeTab === 'schedule' && (
        <div className="rounded-3xl border border-[#211D35]/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-3 border-b border-[#211D35]/10 pb-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-xl font-bold text-[#211D35]">
                Event Run-of-Show Timeline
              </h3>
              <p className="mt-1 text-sm text-[#211D35]/70">{workhorse.executionSummary}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7655E8]/10 px-3.5 py-1 text-xs font-semibold text-[#7655E8]">
              <Calendar className="h-3.5 w-3.5" />
              {workhorse.schedule?.length || 0} Timed Blocks
            </span>
          </div>

          <div className="relative mt-6 space-y-5 before:absolute before:bottom-3 before:left-4 before:top-3 before:w-0.5 before:bg-gradient-to-b before:from-[#7655E8] before:via-[#FF6B81] before:to-[#65C9D7] sm:before:left-28">
            {(workhorse.schedule || []).map((slot) => (
              <div key={slot.id} className="relative flex flex-col gap-3 pl-10 sm:flex-row sm:gap-6 sm:pl-0">
                {/* Time Badge */}
                <div className="sm:w-24 sm:shrink-0 sm:text-right">
                  <span className="inline-block rounded-lg bg-[#7655E8]/10 px-2.5 py-1 font-mono text-xs font-bold text-[#7655E8]">
                    {formatTime12h(slot.startTime)}
                  </span>
                  <span className="mt-0.5 block font-mono text-[11px] text-[#211D35]/55">
                    to {formatTime12h(slot.endTime)}
                  </span>
                </div>

                {/* Timeline Dot */}
                <div
                  aria-hidden="true"
                  className="absolute left-2.5 top-2 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#FF6B81] shadow-sm sm:left-[6.6rem]"
                />

                {/* Content Card */}
                <div className="flex-1 rounded-2xl border border-[#211D35]/10 bg-[#F8F7FF]/65 p-4 transition hover:bg-white hover:shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-base font-bold text-[#211D35]">
                      {slot.activity}
                    </h4>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#D9435B] shadow-2xs">
                      Owner: {slot.responsible}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#211D35]/75">
                    {slot.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                    {(slot.resources || []).map((res) => (
                      <span
                        key={res}
                        className="rounded-md bg-[#65C9D7]/20 px-2 py-0.5 font-semibold text-[#0F7C8C]"
                      >
                        Resource: {res}
                      </span>
                    ))}
                    {slot.dependencies?.length > 0 && (
                      <span className="rounded-md bg-[#211D35]/8 px-2 py-0.5 font-medium text-[#211D35]/70">
                        Deps: {slot.dependencies.join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB C: BUDGET BREAKDOWN */}
      {activeTab === 'budget' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Donut Chart */}
          <div className="min-w-0 rounded-3xl border border-[#211D35]/10 bg-white p-6 shadow-sm lg:col-span-5">
            <h3 className="font-display text-lg font-bold text-[#211D35]">
              Budget Distribution (INR)
            </h3>
            <p className="mt-1 text-xs text-[#211D35]/65">
              Utilization: {budget.utilizationPercent}% • Reserve: {formatINR(budget.remainingBudget)}
            </p>

            <div className="mt-4 h-72 w-full min-w-0">
              <ResponsiveContainer width="100%" height={288} minWidth={0}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={3}
                  >
                    {chartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={<BudgetTooltip totalBudget={budget.totalBudget} />}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-[#F8F7FF] p-3.5 text-center">
              <div>
                <p className="text-[11px] font-medium text-[#211D35]/60">Ceiling</p>
                <p className="font-display text-sm font-bold text-[#211D35]">
                  {formatINR(budget.totalBudget)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#211D35]/60">Planned</p>
                <p className="font-display text-sm font-bold text-[#7655E8]">
                  {formatINR(budget.plannedExpenditure)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#211D35]/60">Remaining</p>
                <p className="font-display text-sm font-bold text-[#0F7C8C]">
                  {formatINR(budget.remainingBudget)}
                </p>
              </div>
            </div>
          </div>

          {/* Category-wise Allocation */}
          <div className="rounded-3xl border border-[#211D35]/10 bg-white p-6 shadow-sm lg:col-span-7">
            <h3 className="font-display text-lg font-bold text-[#211D35]">
              Category-Wise Allocation
            </h3>
            <div className="mt-4 space-y-3.5">
              {(budget.categories || []).map((item, idx) => {
                const share =
                  budget.totalBudget > 0
                    ? Math.round((item.amount / budget.totalBudget) * 1000) / 10
                    : 0;
                const barColor = CHART_COLORS[idx % CHART_COLORS.length];

                return (
                  <div
                    key={item.category}
                    className="rounded-2xl border border-[#211D35]/8 bg-[#F8F7FF]/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: barColor }}
                        />
                        <span className="font-display text-sm font-bold text-[#211D35]">
                          {item.category}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-display text-base font-bold text-[#211D35]">
                          {formatINR(item.amount)}
                        </span>
                        <span className="ml-2 text-xs font-semibold text-[#211D35]/60">
                          ({share}%)
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, share)}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-[#211D35]/70">{item.rationale}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB D: TASK CHECKLIST */}
      {activeTab === 'checklist' && (
        <div className="rounded-3xl border border-[#211D35]/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#211D35]/10 pb-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-xl font-bold text-[#211D35]">
                Actionable Event Checklist
              </h3>
              <p className="mt-1 text-sm text-[#211D35]/70">
                {completedCount} of {checklist.length} tasks completed ({checklistProgress}%)
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'PENDING', 'CRITICAL', 'HIGH', 'MEDIUM'].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setPriorityFilter(filter)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    priorityFilter === filter
                      ? 'bg-[#7655E8] text-white'
                      : 'bg-[#F8F7FF] text-[#211D35]/75 hover:bg-[#7655E8]/10'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#F8F7FF]">
            <div
              className="bg-workflow-gradient h-full rounded-full transition-all duration-300"
              style={{ width: `${checklistProgress}%` }}
            />
          </div>

          <div className="mt-5 space-y-2.5">
            {filteredChecklist.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#211D35]/60">
                No tasks match this filter.
              </p>
            ) : (
              filteredChecklist.map((task) => {
                const done = completedSet.has(task.id);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                      done
                        ? 'border-[#65C9D7]/50 bg-[#65C9D7]/8'
                        : 'border-[#211D35]/10 bg-[#F8F7FF]/55 hover:border-[#7655E8]/35 hover:bg-white'
                    }`}
                  >
                    {done ? (
                      <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#0F7C8C]" />
                    ) : (
                      <Square className="mt-0.5 h-5 w-5 shrink-0 text-[#7655E8]" />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            done ? 'text-[#211D35]/55 line-through' : 'text-[#211D35]'
                          }`}
                        >
                          {task.task}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            task.priority === 'Critical'
                              ? 'bg-[#FF6B81]/18 text-[#D9435B]'
                              : task.priority === 'High'
                                ? 'bg-[#FFB547]/22 text-[#9A5B00]'
                                : 'bg-[#7655E8]/12 text-[#7655E8]'
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#211D35]/65">
                        <span>Owner: {task.responsible}</span>
                        <span>Due: {task.deadline}</span>
                        {task.category && <span>Area: {task.category}</span>}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB E: RISK ANALYSIS */}
      {activeTab === 'risk' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-[#211D35]/10 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-xl font-bold text-[#211D35]">
                  Devil&apos;s Advocate Risk & Validation Report
                </h3>
                <p className="mt-1.5 text-sm text-[#211D35]/80">{validation.finalVerdict}</p>
              </div>
              <span className={`shrink-0 rounded-2xl px-4 py-2 text-xs font-bold ${statusTone.bg} ${statusTone.text}`}>
                {validation.validationStatus}
              </span>
            </div>

            {/* Unresolved Blocking Issues */}
            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#211D35]/60">
                Detected / Unresolved Issues ({validation.issues?.length || 0})
              </h4>
              {!validation.issues?.length ? (
                <div className="mt-2.5 flex items-center gap-2.5 rounded-2xl border border-[#65C9D7]/40 bg-[#65C9D7]/10 p-4 text-sm text-[#0F7C8C]">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>Zero unresolved budget overruns, schedule conflicts, or blocking errors.</span>
                </div>
              ) : (
                <div className="mt-2.5 space-y-2.5">
                  {validation.issues.map((issue, idx) => (
                    <div
                      key={`${issue.affectedItem}-${idx}`}
                      className="flex items-start gap-3 rounded-2xl border border-[#FF6B81]/35 bg-[#FF6B81]/8 p-4"
                    >
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D9435B]" />
                      <div className="text-sm">
                        <span className="font-bold uppercase text-[#D9435B]">
                          [{issue.severity} • {issue.category}]
                        </span>{' '}
                        <span className="text-[#211D35]">{issue.message}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Warnings */}
            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#211D35]/60">
                Operational Warnings & Risks ({validation.warnings?.length || 0})
              </h4>
              <div className="mt-2.5 space-y-2.5">
                {(validation.warnings || []).map((w, idx) => (
                  <div
                    key={`${w.category}-${idx}`}
                    className="flex items-start gap-3 rounded-2xl border border-[#FFB547]/40 bg-[#FFB547]/10 p-4 text-sm"
                  >
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B96B00]" />
                    <div>
                      <span className="font-semibold uppercase text-[#9A5B00]">[{w.category}] </span>
                      <span className="text-[#211D35]/85">{w.message}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Corrections Made */}
            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#211D35]/60">
                Correction Loop History ({correctionHistory?.length || 0} Revision Cycle)
              </h4>
              {!correctionHistory?.length ? (
                <p className="mt-2 text-sm text-[#211D35]/65">
                  Passed validation on the first attempt—no revision loop was required.
                </p>
              ) : (
                <div className="mt-2.5 space-y-3">
                  {correctionHistory.map((cycle) => (
                    <div
                      key={cycle.attempt}
                      className="rounded-2xl border border-[#7655E8]/25 bg-[#F8F7FF] p-4"
                    >
                      <p className="font-display text-sm font-bold text-[#7655E8]">
                        Attempt {cycle.attempt} Caught & Sent Back to Workhorse
                      </p>
                      <p className="mt-1 text-xs text-[#211D35]/75">{cycle.verdict}</p>
                      <ul className="mt-2.5 space-y-1.5 text-xs text-[#211D35]/85">
                        {(cycle.issues || []).map((iss, i) => (
                          <li key={i}>• Fixed: {iss.message}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      </div>

      {/* Consolidated Print / PDF Handbook View */}
      <div className="hidden space-y-6 print:block">
        <div className="print-card rounded-2xl p-4">
          <h3 className="font-display text-base font-bold">Overview & Objective</h3>
          <p className="mt-1 text-xs">{mastermind.eventObjective}</p>
          <p className="mt-2 text-xs font-semibold">
            Budget: {formatINR(budget.totalBudget)} | Planned: {formatINR(budget.plannedExpenditure)} ({budget.utilizationPercent}%) | Remaining: {formatINR(budget.remainingBudget)}
          </p>
        </div>

        <div className="print-card rounded-2xl p-4">
          <h3 className="font-display text-base font-bold">Event Schedule</h3>
          <ul className="mt-2 space-y-1.5 text-xs">
            {(workhorse.schedule || []).map((slot) => (
              <li key={slot.id}>
                <strong>{formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}</strong>: {slot.activity} ({slot.responsible}) — {slot.description}
              </li>
            ))}
          </ul>
        </div>

        <div className="print-card rounded-2xl p-4">
          <h3 className="font-display text-base font-bold">Budget Breakdown (INR)</h3>
          <ul className="mt-2 space-y-1 text-xs">
            {(budget.categories || []).map((c) => (
              <li key={c.category}>
                <strong>{c.category}</strong>: {formatINR(c.amount)} — {c.rationale}
              </li>
            ))}
          </ul>
        </div>

        <div className="print-card rounded-2xl p-4">
          <h3 className="font-display text-base font-bold">Actionable Checklist ({completedCount}/{checklist.length})</h3>
          <ul className="mt-2 space-y-1 text-xs">
            {checklist.map((task) => (
              <li key={task.id}>
                [{completedSet.has(task.id) ? 'x' : ' '}] <strong>{task.task}</strong> — {task.priority} | {task.responsible} | {task.deadline}
              </li>
            ))}
          </ul>
        </div>

        <div className="print-card rounded-2xl p-4">
          <h3 className="font-display text-base font-bold">Devil&apos;s Advocate Risk Report ({validation.validationStatus})</h3>
          <p className="mt-1 text-xs">{validation.finalVerdict}</p>
          {(validation.issues || []).length > 0 && (
            <ul className="mt-2 space-y-1 text-xs">
              {validation.issues.map((iss, i) => (
                <li key={i}>• [{iss.severity}] {iss.message}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function BudgetTooltip({ active, payload, totalBudget }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const val = Number(item.value) || 0;
  const pct = totalBudget > 0 ? Math.round((val / totalBudget) * 1000) / 10 : 0;
  return (
    <div className="rounded-xl border border-[#7655E8]/25 bg-white px-3.5 py-2.5 text-xs shadow-lg">
      <p className="font-display font-bold text-[#211D35]">{item.name}</p>
      <p className="mt-0.5 font-semibold text-[#7655E8]">
        {formatINR(val)} ({pct}%)
      </p>
    </div>
  );
}

function MetricCard({ label, value, sub, icon: Icon, accent }) {
  return (
    <div className="rounded-3xl border border-[#211D35]/10 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#211D35]/55">
          {label}
        </span>
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${accent}18`, color: accent }}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="font-display mt-3 text-2xl font-bold text-[#211D35]">{value}</p>
      <p className="mt-1 text-xs text-[#211D35]/65">{sub}</p>
    </div>
  );
}
