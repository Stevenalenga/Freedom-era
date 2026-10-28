import Link from 'next/link';
import { LeadForm } from '@/components/lead-form';

type HomeProps = {
  searchParams: Promise<{ purl?: string }>;
};

const productCards = [
  {
    title: 'Final Expense Insurance',
    description: 'Do not leave funeral and final medical bills to the people you love. Cover those costs now.',
  },
  {
    title: 'Term Life Insurance',
    description: 'If your income stopped this week, term coverage can replace the paycheck your family depends on.',
  },
  {
    title: 'Indexed Universal Life',
    description: 'Build lasting protection so one missed paycheck does not wipe out the future you are working for.',
  },
  {
    title: 'Annuities',
    description: 'Help keep income coming later in life so your family is not left scrambling when work stops.',
  },
];

export default async function HomePage({ searchParams }: HomeProps) {
  const params = await searchParams;
  const personalizedName = params.purl ? decodeURIComponent(params.purl).replace(/-/g, ' ') : 'your local licensed agent';

  return (
    <main className="bg-[#f8f4ef] text-slate-800">
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-navy to-[#1e3a5f] py-16 text-white">
        <div className="container-shell relative z-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="inline-flex rounded-full border border-red-300/50 bg-red-500/20 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-red-100">
              Do not wait for a crisis
            </p>
            <h1 className="mt-4 text-4xl font-black tracking-tight md:text-6xl">
              What would you do today if you lost your paycheck? Would your family be okay?
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">
              One missed paycheck can put rent, groceries, and bills on your family overnight. Talk with {personalizedName} now and put protection in place before tomorrow is too late.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/qualify" className="rounded-full bg-red-600 px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white transition hover:bg-red-500">
                Protect my family now
              </Link>
              <Link href="/coverage" className="rounded-full border border-white/40 px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white transition hover:border-white">
                See coverage options
              </Link>
            </div>
            <p className="mt-4 text-sm font-semibold text-red-100">Waiting does not protect anyone. Coverage only works if it is in place first.</p>
          </div>

          <LeadForm
            title="Get protection started today"
            subtitle="Share your details now. A licensed agent can call you before the next paycheck is at risk."
            compact
          />
        </div>
        <div className="pointer-events-none absolute -left-16 -top-20 h-72 w-72 rounded-full bg-red-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-indigo-300/20 blur-3xl" />
      </section>

      <section className="border-b border-red-200 bg-[#fff4f0]">
        <div className="container-shell grid gap-6 py-10 md:grid-cols-3">
          <div className="rounded-2xl border border-red-200 bg-white p-5">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-red-700">Today</p>
            <h2 className="mt-2 text-xl font-black text-navy">Your family still has your income.</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">This is the window to lock in protection while you can still qualify and pay premiums.</p>
          </div>
          <div className="rounded-2xl border border-red-200 bg-white p-5">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-red-700">If the paycheck stops</p>
            <h2 className="mt-2 text-xl font-black text-navy">Bills do not wait.</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Mortgage, food, childcare, and funeral costs can land on your family with no backup plan.</p>
          </div>
          <div className="rounded-2xl border border-red-200 bg-white p-5">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-red-700">The hard question</p>
            <h2 className="mt-2 text-xl font-black text-navy">Would they be okay?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">If the answer is no, waiting another week is a decision. Get matched with coverage now.</p>
          </div>
        </div>
      </section>

      <section className="container-shell py-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-700">Protection that cannot wait</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-navy md:text-4xl">Coverage that replaces income when you cannot</h2>
          </div>
          <Link href="/coverage" className="text-sm font-semibold text-navy hover:underline">
            Compare all products
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {productCards.map((card) => (
            <article key={card.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-bold text-navy">{card.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{card.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container-shell pb-14">
        <div className="grid gap-5 rounded-3xl border border-red-200 bg-white p-8 md:grid-cols-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-700">Act now</p>
            <h2 className="mt-2 text-2xl font-black text-navy">Do not leave your family guessing.</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">Speak with a licensed professional today about income replacement and protection in your state. Tomorrow is not guaranteed.</p>
          </div>
          <div className="md:col-span-2">
            <div className="grid gap-3 sm:grid-cols-2">
              <Link href="/agent/get-started" className="rounded-2xl border border-slate-300 px-5 py-4 text-center text-sm font-bold text-slate-700 transition hover:border-navy hover:text-navy">
                Connect with an agent
              </Link>
              <Link href="/book" className="rounded-2xl bg-red-600 px-5 py-4 text-center text-sm font-bold text-white transition hover:bg-red-500">
                Book consultation now
              </Link>
              <Link href="/review" className="rounded-2xl border border-slate-300 px-5 py-4 text-center text-sm font-bold text-slate-700 transition hover:border-navy hover:text-navy">
                Learning center
              </Link>
              <Link href="/agent/dashboard" className="rounded-2xl border border-slate-300 px-5 py-4 text-center text-sm font-bold text-slate-700 transition hover:border-navy hover:text-navy">
                Agent dashboard
              </Link>
              <Link href="/leads/dashboard" className="rounded-2xl border border-slate-300 px-5 py-4 text-center text-sm font-bold text-slate-700 transition hover:border-navy hover:text-navy">
                Lead dashboard
              </Link>
              <Link href="/profile" className="rounded-2xl border border-slate-300 px-5 py-4 text-center text-sm font-bold text-slate-700 transition hover:border-navy hover:text-navy">
                User profile
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
