import { AdminNav } from '@/components/admin-nav';
import { SettingsForm } from '@/components/settings-form';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const settings = await prisma.scoringSetting.findUnique({ where: { id: 1 } });

  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-10 text-slate-800">
      <div className="container-shell max-w-2xl">
        <AdminNav />
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <h1 className="text-3xl font-black text-navy">Tier thresholds</h1>
          <p className="mb-6 mt-2 text-sm text-slate-600">Scores below the warm threshold are Cold.</p>
          <SettingsForm hot={settings?.hotThreshold ?? 70} warm={settings?.warmThreshold ?? 40} />
        </section>
      </div>
    </main>
  );
}
