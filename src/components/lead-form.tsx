'use client';

import { FormEvent, useState } from 'react';

type LeadFormProps = {
  title: string;
  subtitle: string;
  compact?: boolean;
};

type LeadValues = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  zipCode: string;
  productInterest: string;
  consentToContact: boolean;
};

const initialValues: LeadValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  zipCode: '',
  productInterest: 'Final Expense',
  consentToContact: false,
};

export function LeadForm({ title, subtitle, compact = false }: LeadFormProps) {
  const [values, setValues] = useState<LeadValues>(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          phone: values.phone,
          zipCode: values.zipCode,
          productInterest: values.productInterest,
          consentToContact: values.consentToContact,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || 'We could not submit your request. Please try again.');
      }

      setSubmitted(true);
      setValues(initialValues);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong while submitting your request.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-soft md:p-6">
      <h2 className="text-2xl font-bold text-navy">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{subtitle}</p>

      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
            First name
            <input
              value={values.firstName}
              onChange={(event) => setValues((current) => ({ ...current, firstName: event.target.value }))}
              required
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
            Last name
            <input
              value={values.lastName}
              onChange={(event) => setValues((current) => ({ ...current, lastName: event.target.value }))}
              required
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
            Email
            <input
              type="email"
              value={values.email}
              onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
              required
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
            Phone
            <input
              value={values.phone}
              onChange={(event) => setValues((current) => ({ ...current, phone: event.target.value }))}
              required
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
            ZIP code
            <input
              value={values.zipCode}
              onChange={(event) => setValues((current) => ({ ...current, zipCode: event.target.value }))}
              required
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
            Product interest
            <select
              value={values.productInterest}
              onChange={(event) => setValues((current) => ({ ...current, productInterest: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option>Final Expense</option>
              <option>Term Life</option>
              <option>Indexed Universal Life</option>
              <option>Annuity</option>
              <option>Medicare</option>
            </select>
          </label>
        </div>

        <label className="flex items-start gap-2 text-xs leading-5 text-slate-600">
          <input
            type="checkbox"
            checked={values.consentToContact}
            onChange={(event) => setValues((current) => ({ ...current, consentToContact: event.target.checked }))}
            required
            className="mt-0.5"
          />
          I agree to be contacted by a licensed insurance agent for plan information and eligibility details.
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-navy px-5 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Submitting...' : compact ? 'Request call' : 'Connect me with an agent'}
        </button>

        {errorMessage && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{errorMessage}</p>
        )}

        {submitted && (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            Thanks. A licensed agent will review your request and contact you soon.
          </p>
        )}
      </form>
    </div>
  );
}