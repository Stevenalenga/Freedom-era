'use client';

import { FormEvent, useMemo, useState } from 'react';

type ReviewForm = {
  projectName: string;
  domain: string;
  stage: string;
  summary: string;
  goals: string;
  audience: string;
  constraints: string;
  focusAreas: string[];
};

type Criterion = {
  id: string;
  name: string;
  weight: number;
  keywords: string[];
  recommendation: string;
};

type ScoreEntry = {
  id: string;
  name: string;
  score: number;
  weight: number;
  recommendation: string;
};

const criteria: Criterion[] = [
  {
    id: 'ux',
    name: 'UX clarity',
    weight: 0.18,
    keywords: ['journey', 'onboarding', 'user flow', 'friction', 'navigation', 'cta'],
    recommendation: 'Simplify primary flows to one clear next action per section and remove competing CTAs.',
  },
  {
    id: 'value',
    name: 'Value proposition',
    weight: 0.16,
    keywords: ['positioning', 'benefit', 'pain point', 'solution', 'differentiation'],
    recommendation: 'State a stronger problem-outcome promise above the fold and support it with proof points.',
  },
  {
    id: 'performance',
    name: 'Performance',
    weight: 0.14,
    keywords: ['lcp', 'image', 'latency', 'core web vitals', 'bundle'],
    recommendation: 'Audit media size and route payloads, then target faster first contentful interaction.',
  },
  {
    id: 'content',
    name: 'Content quality',
    weight: 0.14,
    keywords: ['copy', 'headline', 'messaging', 'tone', 'consistency'],
    recommendation: 'Tighten headline hierarchy and reduce generic copy by adding concrete outcomes.',
  },
  {
    id: 'conversion',
    name: 'Conversion readiness',
    weight: 0.18,
    keywords: ['lead', 'form', 'qualification', 'intent', 'funnel'],
    recommendation: 'Align qualification forms with intent tiers and add trust signals near submission points.',
  },
  {
    id: 'technical',
    name: 'Technical robustness',
    weight: 0.2,
    keywords: ['error handling', 'validation', 'api', 'test', 'state'],
    recommendation: 'Add input validation, fallback UI states, and a smoke-test checklist for key routes.',
  },
];

const initialForm: ReviewForm = {
  projectName: '',
  domain: 'Insurance',
  stage: 'MVP',
  summary: '',
  goals: '',
  audience: '',
  constraints: '',
  focusAreas: ['ux', 'conversion'],
};

function countMatches(source: string, keywords: string[]): number {
  const text = source.toLowerCase();
  return keywords.reduce((sum, keyword) => (text.includes(keyword) ? sum + 1 : sum), 0);
}

function clamp(min: number, value: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function computeReview(form: ReviewForm) {
  const allText = `${form.summary} ${form.goals} ${form.audience} ${form.constraints}`.trim();
  const wordCount = allText.split(/\s+/).filter(Boolean).length;
  const detailScore = clamp(1, Math.floor(wordCount / 30) + 2, 6);

  const scoreByCriterion: ScoreEntry[] = criteria.map((criterion) => {
    const relevanceBonus = form.focusAreas.includes(criterion.id) ? 2 : 0;
    const keywordBonus = clamp(0, countMatches(allText, criterion.keywords), 2);
    const score = clamp(1, detailScore + relevanceBonus + keywordBonus, 10);

    return {
      id: criterion.id,
      name: criterion.name,
      weight: criterion.weight,
      score,
      recommendation: criterion.recommendation,
    };
  });

  const weightedTotal = scoreByCriterion.reduce((sum, item) => sum + item.score * item.weight, 0);
  const overallScore = Number(weightedTotal.toFixed(1));

  const status =
    overallScore >= 8
      ? 'Launch-ready'
      : overallScore >= 6.5
        ? 'Promising with improvements'
        : 'Needs structural refinement';

  const priorities = [...scoreByCriterion].sort((a, b) => a.score - b.score).slice(0, 3);

  return {
    wordCount,
    overallScore,
    status,
    scoreByCriterion,
    priorities,
  };
}

export default function ReviewPage() {
  const [form, setForm] = useState<ReviewForm>(initialForm);
  const [submitted, setSubmitted] = useState(false);

  const review = useMemo(() => computeReview(form), [form]);

  function updateField<K extends keyof ReviewForm>(key: K, value: ReviewForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function onFocusAreaChange(id: string, checked: boolean) {
    setForm((current) => {
      const nextAreas = checked
        ? [...current.focusAreas, id]
        : current.focusAreas.filter((area) => area !== id);
      return { ...current, focusAreas: nextAreas };
    });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-12 text-slate-800 md:py-16">
      <div className="container-shell">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft md:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-navy/80">Project review workspace</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-navy md:text-5xl">Run a structured project review.</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
            This tool scores product readiness, highlights weak spots, and generates immediate implementation priorities from your project context.
          </p>
        </section>

        <section className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_1fr]">
          <form onSubmit={onSubmit} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-2xl font-bold text-navy">Review input</h2>
            <p className="mt-2 text-sm text-slate-500">Add context so the report reflects your real build status.</p>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">
                Project name
                <input
                  value={form.projectName}
                  onChange={(event) => updateField('projectName', event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-navy/20 transition focus:ring"
                  placeholder="Freedom Era"
                />
              </label>
              <label className="text-sm font-semibold text-slate-700">
                Domain
                <input
                  value={form.domain}
                  onChange={(event) => updateField('domain', event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-navy/20 transition focus:ring"
                  placeholder="Insurance"
                />
              </label>
              <label className="text-sm font-semibold text-slate-700">
                Stage
                <select
                  value={form.stage}
                  onChange={(event) => updateField('stage', event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-navy/20 transition focus:ring"
                >
                  <option>MVP</option>
                  <option>Beta</option>
                  <option>Production</option>
                  <option>Scale-up</option>
                </select>
              </label>
              <label className="text-sm font-semibold text-slate-700">
                Audience
                <input
                  value={form.audience}
                  onChange={(event) => updateField('audience', event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-navy/20 transition focus:ring"
                  placeholder="Primary user profile"
                />
              </label>
            </div>

            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Project summary
              <textarea
                value={form.summary}
                onChange={(event) => updateField('summary', event.target.value)}
                rows={4}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-navy/20 transition focus:ring"
                placeholder="Describe the product, key routes, and what users are expected to do."
              />
            </label>

            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Business and technical goals
              <textarea
                value={form.goals}
                onChange={(event) => updateField('goals', event.target.value)}
                rows={3}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-navy/20 transition focus:ring"
                placeholder="Example: improve qualification conversion, reduce drop-off, improve Core Web Vitals."
              />
            </label>

            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Constraints and risks
              <textarea
                value={form.constraints}
                onChange={(event) => updateField('constraints', event.target.value)}
                rows={3}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-navy/20 transition focus:ring"
                placeholder="Dependencies, compliance constraints, technical debt, or missing systems."
              />
            </label>

            <fieldset className="mt-5">
              <legend className="text-sm font-semibold text-slate-700">Focus areas for this review</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {criteria.map((criterion) => (
                  <label key={criterion.id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.focusAreas.includes(criterion.id)}
                      onChange={(event) => onFocusAreaChange(criterion.id, event.target.checked)}
                    />
                    {criterion.name}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="submit" className="primary-btn">Generate review</button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  setForm(initialForm);
                  setSubmitted(false);
                }}
              >
                Reset
              </button>
            </div>
          </form>

          <aside className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-2xl font-bold text-navy">Review report</h2>
            <p className="mt-2 text-sm text-slate-500">Live preview updates as your inputs change.</p>

            <div className="mt-6 rounded-2xl bg-[#edf2f7] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Overall score</p>
              <p className="mt-2 text-4xl font-bold text-navy">{review.overallScore}/10</p>
              <p className="mt-1 text-sm font-medium text-slate-700">{review.status}</p>
              <p className="mt-3 text-xs text-slate-500">Based on {review.wordCount} contextual words and selected focus areas.</p>
            </div>

            <div className="mt-6 space-y-3">
              {review.scoreByCriterion.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold text-navy">{item.name}</p>
                    <p className="text-sm font-bold text-slate-700">{item.score}/10</p>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-navy" style={{ width: `${item.score * 10}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">Top priorities</p>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-amber-900">
                {review.priorities.map((item) => (
                  <li key={item.id}>
                    <span className="font-semibold">{item.name}:</span> {item.recommendation}
                  </li>
                ))}
              </ul>
            </div>

            {submitted ? (
              <p className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                Review generated for {form.projectName || 'your project'} in the {form.domain} domain ({form.stage} stage).
              </p>
            ) : (
              <p className="mt-6 text-sm text-slate-500">Submit the form to lock this review snapshot for your current scope.</p>
            )}
          </aside>
        </section>
      </div>
    </main>
  );
}