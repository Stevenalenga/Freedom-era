'use client';

import { FormEvent, useEffect, useState } from 'react';

type Option = { id: number; label: string };
type Question = { id: number; text: string; type: 'single' | 'multi'; required: boolean; options: Option[] };

type Contact = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  state: string;
  consentToContact: boolean;
  website: string;
};

const initialContact: Contact = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  state: '',
  consentToContact: false,
  website: '',
};

const inputClass = 'mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm';
const labelClass = 'text-xs font-bold uppercase tracking-[0.1em] text-slate-500';

export function QualifyForm() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [step, setStep] = useState<'questions' | 'contact' | 'done'>('questions');
  const [answers, setAnswers] = useState<Record<number, number[]>>({});
  const [contact, setContact] = useState<Contact>(initialContact);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/qualify/questions')
      .then(async (response) => {
        if (!response.ok) throw new Error();
        return (await response.json()) as { questions: Question[] };
      })
      .then((data) => setQuestions(data.questions))
      .catch(() => setLoadError('We could not load the questionnaire. Please refresh and try again.'));
  }, []);

  function select(question: Question, optionId: number) {
    setAnswers((current) => {
      const existing = current[question.id] ?? [];
      if (question.type === 'single') {
        return { ...current, [question.id]: [optionId] };
      }
      return {
        ...current,
        [question.id]: existing.includes(optionId) ? existing.filter((id) => id !== optionId) : [...existing, optionId],
      };
    });
  }

  function goToContact() {
    const missing = questions.find((q) => q.required && !(answers[q.id]?.length));
    if (missing) {
      setError(`Please answer: ${missing.text}`);
      return;
    }
    setError(null);
    setStep('contact');
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/qualify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...contact,
          answers: Object.entries(answers).map(([questionId, optionIds]) => ({
            questionId: Number(questionId),
            optionIds,
          })),
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || 'We could not submit your answers. Please try again.');
      }
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (step === 'done') {
    return (
      <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-soft">
        <h2 className="text-2xl font-bold text-navy">Thank you</h2>
        <p className="mt-2 text-sm text-slate-600">
          We received your answers. A licensed agent will review them and be in touch with you soon.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-soft md:p-6">
      <h2 className="text-2xl font-bold text-navy">
        {step === 'questions' ? 'A few quick questions' : 'How can we reach you?'}
      </h2>

      {loadError && <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{loadError}</p>}

      {step === 'questions' && (
        <div className="mt-4 space-y-5">
          {questions.map((question) => (
            <fieldset key={question.id}>
              <legend className="text-sm font-bold text-slate-800">
                {question.text}
                {question.type === 'multi' && <span className="ml-2 text-xs font-normal text-slate-500">(select all that apply)</span>}
              </legend>
              <div className="mt-2 grid gap-2">
                {question.options.map((option) => (
                  <label key={option.id} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700">
                    <input
                      type={question.type === 'single' ? 'radio' : 'checkbox'}
                      name={`q-${question.id}`}
                      checked={answers[question.id]?.includes(option.id) ?? false}
                      onChange={() => select(question, option.id)}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

          <button
            type="button"
            onClick={goToContact}
            disabled={questions.length === 0}
            className="w-full rounded-full bg-navy px-5 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white transition hover:brightness-110 disabled:opacity-60"
          >
            Continue
          </button>
        </div>
      )}

      {step === 'contact' && (
        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            <label className={labelClass}>
              First name
              <input required className={inputClass} value={contact.firstName} onChange={(e) => setContact({ ...contact, firstName: e.target.value })} />
            </label>
            <label className={labelClass}>
              Last name
              <input required className={inputClass} value={contact.lastName} onChange={(e) => setContact({ ...contact, lastName: e.target.value })} />
            </label>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <label className={labelClass}>
              Email
              <input required type="email" className={inputClass} value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
            </label>
            <label className={labelClass}>
              Phone
              <input required className={inputClass} value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
            </label>
          </div>
          <label className={labelClass}>
            State (2 letters)
            <input maxLength={2} className={inputClass} value={contact.state} onChange={(e) => setContact({ ...contact, state: e.target.value.toUpperCase() })} />
          </label>

          {/* Honeypot field, hidden from real users */}
          <input
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            name="website"
            value={contact.website}
            onChange={(e) => setContact({ ...contact, website: e.target.value })}
          />

          <label className="flex items-start gap-2 text-xs leading-5 text-slate-600">
            <input
              type="checkbox"
              required
              className="mt-0.5"
              checked={contact.consentToContact}
              onChange={(e) => setContact({ ...contact, consentToContact: e.target.checked })}
            />
            I agree to be contacted by a licensed insurance agent for plan information and eligibility details.
          </label>

          <div className="flex gap-3">
            <button type="button" onClick={() => setStep('questions')} className="rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700">
              Back
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-full bg-navy px-5 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {isSubmitting ? 'Submitting...' : 'Connect me with an agent'}
            </button>
          </div>
        </form>
      )}

      {error && <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}
