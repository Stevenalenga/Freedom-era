import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

type AgentParams = {
  params: Promise<{ slug: string }>;
};

export default async function AgentPage({ params }: AgentParams) {
  const resolvedParams = await params;
  const slug = decodeURIComponent(resolvedParams.slug);

  const agent = await prisma.agent.findUnique({
    where: { slug },
    select: {
      fullName: true,
      email: true,
      phone: true,
      stateLicense: true,
    },
  });

  if (!agent) {
    notFound();
  }

  const initials = agent.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-16 text-slate-800">
      <div className="container-shell">
        <div className="mx-auto max-w-4xl rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft md:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-navy/80">Agent profile</p>
          <h1 className="mt-3 text-4xl font-bold text-navy">{agent.fullName}</h1>
          <div className="mt-8 grid gap-6 md:grid-cols-[200px_1fr]">
            <div className="flex h-52 items-center justify-center rounded-[1.75rem] bg-[#edf2f7] text-4xl font-bold text-navy">
              {initials || 'AG'}
            </div>
            <div className="space-y-4 text-base leading-7 text-slate-600">
              <p>
                Licensed insurance advisor helping individuals and families evaluate protection strategies with a personalized, conversion-focused approach.
              </p>
              <p>Email: {agent.email}</p>
              <p>Phone: {agent.phone || 'Not provided'}</p>
              <p className="font-semibold text-navy">State license: {agent.stateLicense || 'Pending verification'}</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
