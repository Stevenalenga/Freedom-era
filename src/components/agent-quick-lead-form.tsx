'use client';

import { FormEvent, useState } from 'react';

type AgentQuickLeadFormProps = {
  agentSlug?: string;
};

type LeadValues = {
  fullName: string;
  email: string;
  phone: string;
  product: string;
  state: string;
};

const initialValues: LeadValues = {
  fullName: '',
  email: '',
  phone: '',
  product: 'Final Expense',
  state: 'NA',
};

export function AgentQuickLeadForm({ agentSlug = 'lilian-agembo' }: AgentQuickLeadFormProps) {
  const [values, setValues] = useState<LeadValues>(initialValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setSubmitted(false);
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          product: values.product,
          state: values.state,
          source: 'Agent Dashboard',
          agentSlug,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || 'Unable to save lead. Please try again.');
      }

      setValues(initialValues);
      setSubmitted(true);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong while saving this lead.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-3">
      <label className="block text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
        Full name
        <input
          value={values.fullName}
          onChange={(event) => setValues((current) => ({ ...current, fullName: event.target.value }))}
          required
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </label>

      <label className="block text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
        Email (optional)
        <input
          type="email"
          value={values.email}
          onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </label>

      <label className="block text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
        Phone
        <input
          value={values.phone}
          onChange={(event) => setValues((current) => ({ ...current, phone: event.target.value }))}
          required
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
          Product focus
          <select
            value={values.product}
            onChange={(event) => setValues((current) => ({ ...current, product: event.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option>Final Expense</option>
            <option>Term Life</option>
            <option>IUL</option>
            <option>Annuity</option>
          </select>
        </label>

        <label className="block text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
          State
          <input
            value={values.state}
            maxLength={2}
            onChange={(event) => setValues((current) => ({ ...current, state: event.target.value.toUpperCase() }))}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            placeholder="TX"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-navy px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Saving lead...' : 'Save lead'}
      </button>

      {errorMessage && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{errorMessage}</p>}

      {submitted && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          Lead saved to the database.
        </p>
      )}
    </form>
  );
}
