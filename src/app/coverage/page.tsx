import Link from 'next/link';

const coverageData = [
  {
    name: 'Term Life Insurance',
    summary: 'A cost-effective option for temporary protection for families and income replacement.',
    bestFor: 'Mortgage, childcare, and short- to medium-term obligations.',
  },
  {
    name: 'Whole Life Insurance',
    summary: 'Permanent coverage with lifelong protection and long-term cash value potential.',
    bestFor: 'Clients seeking lasting protection and legacy-focused planning.',
  },
  {
    name: 'Universal Life Insurance',
    summary: 'Flexible permanent coverage that can adapt to changing goals and income levels.',
    bestFor: 'People balancing flexibility with long-term financial planning.',
  },
  {
    name: 'Final Expense Insurance',
    summary: 'Coverage designed to ease the financial and emotional burden of end-of-life costs.',
    bestFor: 'Families that want practical planning for funerals and final expenses.',
  },
];

export default function CoveragePage() {
  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-16 text-slate-800">
      <div className="container-shell">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-700">If the paycheck stopped today</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-navy md:text-5xl">Would your family still be okay?</h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            Coverage is not something to shop after a crisis. Choose protection now so rent, childcare, and final expenses do not fall on the people who depend on you.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {coverageData.map((policy) => (
            <article key={policy.name} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-bold text-navy">{policy.name}</h2>
              <p className="mt-4 text-base leading-7 text-slate-600">{policy.summary}</p>
              <div className="mt-6 rounded-2xl bg-[#edf2f7] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Best for</p>
                <p className="mt-2 text-base font-medium text-slate-700">{policy.bestFor}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-[2rem] bg-navy p-8 text-white shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-300">Do not wait</p>
          <h2 className="mt-3 text-3xl font-bold">Get matched now — before the next paycheck is the one that never comes.</h2>
          <div className="mt-6">
            <Link href="/agent/get-started" className="primary-btn bg-red-600 text-white hover:brightness-110">Start qualification now</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
