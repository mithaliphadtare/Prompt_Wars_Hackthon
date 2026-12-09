import React, { useState, useEffect } from 'react';
import {
  Calendar,
  IndianRupee,
  Users,
  FileText,
  Sparkles,
  AlertCircle,
  Wand2,
} from 'lucide-react';

const EVENT_TYPES = [
  'College Fest',
  'Technical Workshop',
  'Hackathon',
  'Birthday Party',
  'Conference',
  'Cultural Event',
  'Custom Event',
];

const QUICK_PRESETS = [
  {
    label: 'College Fest • ₹2L',
    values: {
      eventType: 'College Fest',
      customEventName: '',
      totalBudget: '200000',
      guestCount: '320',
      requirements: 'Parallel tech & cultural stages, food stalls, sponsor booths, and campus security.',
    },
  },
  {
    label: 'AI Hackathon • 150 guests',
    values: {
      eventType: 'Hackathon',
      customEventName: '',
      totalBudget: '120000',
      guestCount: '150',
      requirements: 'Include dual-track mentor pods, high-speed Wi-Fi backup, and veg/vegan refreshments.',
    },
  },
  {
    label: 'Small Workshop • ₹15K',
    values: {
      eventType: 'Technical Workshop',
      customEventName: '',
      totalBudget: '15000',
      guestCount: '40',
      requirements: 'Compact 3-hour hands-on lab with projector, power strips, and tea/snacks.',
    },
  },
  {
    label: 'Birthday Bash • 40 guests',
    values: {
      eventType: 'Birthday Party',
      customEventName: '',
      totalBudget: '55000',
      guestCount: '40',
      requirements: 'Outdoor fairy-light decor, custom cake moment, DJ setup, and vegetarian buffet.',
    },
  },
];

function getDefaultDate() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

export function EventForm({ initialValues, isGenerating, onSubmit }) {
  const [form, setForm] = useState({
    eventType: initialValues?.eventType || 'Hackathon',
    customEventName: initialValues?.customEventName || '',
    eventDate: initialValues?.eventDate || getDefaultDate(),
    totalBudget: initialValues?.totalBudget ? String(initialValues.totalBudget) : '120000',
    guestCount: initialValues?.guestCount ? String(initialValues.guestCount) : '120',
    requirements:
      initialValues?.requirements ||
      'Need smooth guest check-in, reliable AV setup, inclusive catering, and clear volunteer ownership.',
  });

  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (initialValues) {
      setForm({
        eventType: initialValues.eventType || 'Hackathon',
        customEventName: initialValues.customEventName || '',
        eventDate: initialValues.eventDate || getDefaultDate(),
        totalBudget: initialValues.totalBudget ? String(initialValues.totalBudget) : '',
        guestCount: initialValues.guestCount ? String(initialValues.guestCount) : '',
        requirements: initialValues.requirements || '',
      });
    }
  }, [initialValues]);

  const validate = (values) => {
    const errors = {};
    if (!values.eventType) {
      errors.eventType = 'Please select an event type.';
    }
    if (values.eventType === 'Custom Event' && !values.customEventName.trim()) {
      errors.customEventName = 'Please enter a name for your custom event.';
    }
    if (!values.eventDate) {
      errors.eventDate = 'Please choose an event date.';
    }
    const budgetNum = Number(values.totalBudget);
    if (!values.totalBudget || !Number.isFinite(budgetNum) || budgetNum < 500) {
      errors.totalBudget = 'Enter a valid budget of at least ₹500.';
    }
    const guestsNum = Number(values.guestCount);
    if (
      !values.guestCount ||
      !Number.isFinite(guestsNum) ||
      guestsNum < 1 ||
      !Number.isInteger(guestsNum)
    ) {
      errors.guestCount = 'Enter a whole number of at least 1 guest.';
    }
    return errors;
  };

  const errors = validate(form);
  const isValid = Object.keys(errors).length === 0;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const applyPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      ...preset.values,
      eventDate: prev.eventDate || getDefaultDate(),
    }));
    setTouched({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({
      eventType: true,
      customEventName: true,
      eventDate: true,
      totalBudget: true,
      guestCount: true,
    });
    if (!isValid || isGenerating) return;

    onSubmit({
      eventType: form.eventType,
      customEventName: form.eventType === 'Custom Event' ? form.customEventName.trim() : '',
      eventDate: form.eventDate,
      totalBudget: Math.round(Number(form.totalBudget)),
      guestCount: Math.round(Number(form.guestCount)),
      requirements: form.requirements.trim(),
    });
  };

  return (
    <div className="gradient-border-card p-6 shadow-[0_20px_50px_-20px_rgba(118,85,232,0.2)] sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#211D35]/10 pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7655E8]/10 px-3 py-1 text-xs font-semibold text-[#7655E8]">
            <Wand2 className="h-3.5 w-3.5" />
            Event Creation Brief
          </span>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#211D35] sm:text-3xl">
            Configure Your Event
          </h2>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap gap-2">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={isGenerating}
              onClick={() => applyPreset(preset)}
              className="rounded-xl border border-[#7655E8]/20 bg-[#F8F7FF] px-3 py-1.5 text-xs font-medium text-[#7655E8] transition hover:bg-[#7655E8]/10 disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        {/* 1. Event Type */}
        <div>
          <label className="block text-sm font-semibold text-[#211D35]">
            1. Event Type <span className="text-[#FF6B81]">*</span>
          </label>
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            {EVENT_TYPES.map((type) => {
              const selected = form.eventType === type;
              return (
                <button
                  key={type}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleChange('eventType', type)}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    selected
                      ? 'bg-[#7655E8] text-white shadow-md shadow-[#7655E8]/25'
                      : 'border border-[#211D35]/12 bg-[#F8F7FF]/70 text-[#211D35]/80 hover:border-[#7655E8]/40 hover:bg-white'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
          {touched.eventType && errors.eventType && (
            <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#D9435B]">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.eventType}
            </p>
          )}

          {form.eventType === 'Custom Event' && (
            <div className="mt-3">
              <label htmlFor="customEventName" className="block text-xs font-semibold text-[#211D35]/75">
                Custom Event Name <span className="text-[#FF6B81]">*</span>
              </label>
              <input
                id="customEventName"
                type="text"
                disabled={isGenerating}
                value={form.customEventName}
                onChange={(e) => handleChange('customEventName', e.target.value)}
                placeholder="e.g., Product Launch Mixer or Alumni Reunion"
                className="mt-1.5 w-full rounded-xl border border-[#211D35]/15 bg-[#F8F7FF]/60 px-4 py-2.5 text-sm text-[#211D35] outline-none focus:border-[#7655E8] focus:bg-white"
              />
              {touched.customEventName && errors.customEventName && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#D9435B]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.customEventName}
                </p>
              )}
            </div>
          )}
        </div>

        {/* 2, 3, 4: Date, Budget INR, Guests */}
        <div className="grid gap-5 md:grid-cols-3">
          {/* Date */}
          <div>
            <label htmlFor="eventDate" className="block text-sm font-semibold text-[#211D35]">
              2. Event Date <span className="text-[#FF6B81]">*</span>
            </label>
            <div className="relative mt-2">
              <Calendar className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#7655E8]" />
              <input
                id="eventDate"
                type="date"
                disabled={isGenerating}
                value={form.eventDate}
                onChange={(e) => handleChange('eventDate', e.target.value)}
                className="w-full rounded-xl border border-[#211D35]/15 bg-[#F8F7FF]/60 py-2.5 pl-10 pr-4 text-sm font-medium text-[#211D35] outline-none focus:border-[#7655E8] focus:bg-white"
              />
            </div>
            {touched.eventDate && errors.eventDate && (
              <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#D9435B]">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.eventDate}
              </p>
            )}
          </div>

          {/* Total Budget (INR) */}
          <div>
            <label htmlFor="totalBudget" className="block text-sm font-semibold text-[#211D35]">
              3. Total Budget (INR) <span className="text-[#FF6B81]">*</span>
            </label>
            <div className="relative mt-2">
              <IndianRupee className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#FF6B81]" />
              <input
                id="totalBudget"
                type="number"
                min={500}
                step={500}
                disabled={isGenerating}
                value={form.totalBudget}
                onChange={(e) => handleChange('totalBudget', e.target.value)}
                placeholder="e.g., 100000"
                className="w-full rounded-xl border border-[#211D35]/15 bg-[#F8F7FF]/60 py-2.5 pl-10 pr-4 text-sm font-medium text-[#211D35] outline-none focus:border-[#7655E8] focus:bg-white"
              />
            </div>
            {touched.totalBudget && errors.totalBudget && (
              <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#D9435B]">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.totalBudget}
              </p>
            )}
          </div>

          {/* Number of Guests */}
          <div>
            <label htmlFor="guestCount" className="block text-sm font-semibold text-[#211D35]">
              4. Number of Guests <span className="text-[#FF6B81]">*</span>
            </label>
            <div className="relative mt-2">
              <Users className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#0F7C8C]" />
              <input
                id="guestCount"
                type="number"
                min={1}
                step={1}
                disabled={isGenerating}
                value={form.guestCount}
                onChange={(e) => handleChange('guestCount', e.target.value)}
                placeholder="e.g., 150"
                className="w-full rounded-xl border border-[#211D35]/15 bg-[#F8F7FF]/60 py-2.5 pl-10 pr-4 text-sm font-medium text-[#211D35] outline-none focus:border-[#7655E8] focus:bg-white"
              />
            </div>
            {touched.guestCount && errors.guestCount && (
              <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#D9435B]">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.guestCount}
              </p>
            )}
          </div>
        </div>

        {/* 5. Additional Requirements */}
        <div>
          <label htmlFor="requirements" className="block text-sm font-semibold text-[#211D35]">
            5. Additional Event Requirements
          </label>
          <div className="relative mt-2">
            <FileText className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#7655E8]/70" />
            <textarea
              id="requirements"
              rows={3}
              disabled={isGenerating}
              value={form.requirements}
              onChange={(e) => handleChange('requirements', e.target.value)}
              placeholder="Mention dietary needs, parallel tracks, AV gear, themes, accessibility, or strict constraints..."
              className="w-full rounded-xl border border-[#211D35]/15 bg-[#F8F7FF]/60 py-2.5 pl-10 pr-4 text-sm text-[#211D35] outline-none focus:border-[#7655E8] focus:bg-white"
            />
          </div>
        </div>

        {/* Submit Row */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-[#211D35]/10 pt-5 sm:flex-row sm:items-center">
          <p className="text-xs text-[#211D35]/65">
            Mastermind, Workhorse, and Devil&apos;s Advocate execute sequentially with deterministic
            INR & overlap checks.
          </p>

          <button
            type="submit"
            disabled={!isValid || isGenerating}
            className="btn-primary-gradient inline-flex w-full items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <Sparkles className="h-4 w-4" />
            {isGenerating ? 'Agents Collaborating...' : 'Generate My Event Plan'}
          </button>
        </div>
      </form>
    </div>
  );
}
