import Link from 'next/link';
import { getLeadDashboardData } from '@/lib/dashboard-data';

export const dynamic = 'force-dynamic';

const fallbackPipeline = [
  { stage: 'New', count: 0, tone: 'bg-slate-50 text-slate-700' },
  { stage: 'Contacted', count: 0, tone: 'bg-slate-50 text-slate-700' },
  { stage: 'Qualified', count: 0, tone: 'bg-slate-50 text-slate-700' },
  { stage: 'Closed', count: 0, tone: 'bg-slate-50 text-slate-700' },
];

export default async function LeadDashboardPage() {
  let pipeline = fallbackPipeline;
  let leadQueue: { name: string; source: string; product: string; owner: string; status: string }[] = [];

  try {
    const data = await getLeadDashboardData();
    pipeline = data.pipeline;
    leadQueue = data.leadQueue;
  } catch {
    // Render fallback cards when DB credentials are not ready.
  }

  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-12 text-slate-800 md:py-16">
      <div className="container-shell space-y-8">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Lead dashboard</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-navy">Pipeline and lead quality monitoring</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            Track lead velocity, ownership, and conversion readiness across all acquisition channels.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {pipeline.map((item) => (
              <article key={item.stage} className={`rounded-2xl p-4 ${item.tone}`}>
                <p className="text-xs font-bold uppercase tracking-[0.14em]">{item.stage}</p>
                <p className="mt-2 text-3xl font-black">{item.count}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-black text-navy">Lead queue</h2>
            <div className="flex gap-2">
              <button type="button" className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-700">Export CSV</button>
              <button type="button" className="rounded-full bg-navy px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white">Assign owner</button>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-[0.12em] text-slate-500">
                  <th className="px-2 py-3">Lead</th>
                  <th className="px-2 py-3">Source</th>
                  <th className="px-2 py-3">Product</th>
                  <th className="px-2 py-3">Owner</th>
                  <th className="px-2 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {leadQueue.map((lead) => (
                  <tr key={`${lead.name}-${lead.product}`} className="border-b border-slate-100">
                    <td className="px-2 py-3 font-semibold text-navy">{lead.name}</td>
                    <td className="px-2 py-3 text-slate-700">{lead.source}</td>
                    <td className="px-2 py-3 text-slate-700">{lead.product}</td>
                    <td className="px-2 py-3 text-slate-700">{lead.owner}</td>
                    <td className="px-2 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{lead.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/agent/dashboard" className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-700">
              Open agent dashboard
            </Link>
            <Link href="/profile" className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-700">
              Open user profile
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
