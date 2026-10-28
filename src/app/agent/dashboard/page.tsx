import { getAgentDashboardData } from '@/lib/dashboard-data';
import { AgentQuickLeadForm } from '@/components/agent-quick-lead-form';

export const dynamic = 'force-dynamic';

const fallbackStats = [
  { label: 'New leads', value: '0', delta: 'database unavailable' },
  { label: 'Contacted', value: '0', delta: 'database unavailable' },
  { label: 'Enrollments', value: '0', delta: 'database unavailable' },
  { label: 'Avg. response time', value: '0m', delta: 'database unavailable' },
];

export default async function AgentDashboardPage() {
  let stats = fallbackStats;
  let recentLeads: { name: string; product: string; state: string; status: string }[] = [];

  try {
    const data = await getAgentDashboardData();
    stats = data.stats;
    recentLeads = data.recentLeads;
  } catch {
    // Render fallback cards when DB credentials are not ready.
  }

  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-12 text-slate-800 md:py-16">
      <div className="container-shell">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Agent dashboard</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-navy">Lead operations and conversion performance</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            Track incoming leads, manage callbacks, and move qualified prospects through your enrollment pipeline.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {stats.map((item) => (
              <article key={item.label} className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">{item.label}</p>
                <p className="mt-2 text-3xl font-black text-navy">{item.value}</p>
                <p className="mt-1 text-xs text-slate-600">{item.delta}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-2xl font-black text-navy">Recent leads</h2>
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-[0.12em] text-slate-500">
                    <th className="px-2 py-3">Name</th>
                    <th className="px-2 py-3">Product</th>
                    <th className="px-2 py-3">State</th>
                    <th className="px-2 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.map((lead) => (
                    <tr key={lead.name} className="border-b border-slate-100">
                      <td className="px-2 py-3 font-semibold text-navy">{lead.name}</td>
                      <td className="px-2 py-3 text-slate-700">{lead.product}</td>
                      <td className="px-2 py-3 text-slate-700">{lead.state}</td>
                      <td className="px-2 py-3">
                        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{lead.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-2xl font-black text-navy">Quick lead intake</h2>
            <p className="mt-2 text-sm text-slate-600">Use this internal form to manually add referral leads.</p>
            <AgentQuickLeadForm agentSlug="lilian-agembo" />
          </div>
        </section>
      </div>
    </main>
  );
}
