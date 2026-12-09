import Link from 'next/link';
import { QualifyForm } from '@/components/qualify-form';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function AgentGetStartedPage() {
  let agents: { slug: string; fullName: string; phone: string | null; stateLicense: string | null }[] = [];

  try {
    agents = await prisma.agent.findMany({
      orderBy: { fullName: 'asc' },
      select: { slug: true, fullName: true, phone: true, stateLicense: true },
    });
  } catch {
    agents = [];
  }

  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-12 text-slate-800 md:py-16">
      <div className="container-shell grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <section>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-700">Find an agent</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-navy">Get started with a licensed agent</h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Answer a few questions so a licensed advisor can prepare options for your family, or open an agent profile to see who would help you.
          </p>

          <div className="mt-8 space-y-3">
            {agents.length === 0 ? (
              <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-6 text-slate-600">
                Complete the qualification and a licensed agent will be matched to you.
              </p>
            ) : (
              agents.map((agent) => (
                <Link
                  key={agent.slug}
                  href={`/agent/${agent.slug}`}
                  className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-navy"
                >
                  <p className="text-lg font-bold text-navy">{agent.fullName}</p>
                  <p className="mt-1 text-sm text-slate-600">{agent.stateLicense || 'License pending verification'}</p>
                  {agent.phone ? <p className="mt-1 text-sm text-slate-600">{agent.phone}</p> : null}
                </Link>
              ))
            )}
          </div>
        </section>

        <QualifyForm />
      </div>
    </main>
  );
}
