import Link from 'next/link';
import { getUserProfileData } from '@/lib/dashboard-data';

export const dynamic = 'force-dynamic';

const fallbackProfile = {
  fullName: 'Member Name',
  phone: '(555) 010-2727',
  email: 'member@example.com',
  preferredContactWindow: 'Weekdays, 10am-2pm',
  assignedAgent: 'Unassigned',
};

export default async function ProfilePage() {
  let profile = fallbackProfile;
  let policies: { title: string; policyId: string; status: string; renewalText: string }[] = [];

  try {
    const data = await getUserProfileData();
    profile = data.profile;
    policies = data.policies;
  } catch {
    // Render fallback content when DB credentials are not ready.
  }

  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-12 text-slate-800 md:py-16">
      <div className="container-shell space-y-8">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">User profile</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-navy">Welcome back, Member</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            Manage your contact details, communication preferences, and policy activity from one place.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Primary contact</p>
              <p className="mt-2 text-lg font-bold text-navy">{profile.phone}</p>
              <p className="text-xs text-slate-600">{profile.email}</p>
            </article>
            <article className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Preferred contact time</p>
              <p className="mt-2 text-lg font-bold text-navy">{profile.preferredContactWindow}</p>
              <p className="text-xs text-slate-600">Local time</p>
            </article>
            <article className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Assigned agent</p>
              <p className="mt-2 text-lg font-bold text-navy">{profile.assignedAgent}</p>
              <p className="text-xs text-slate-600">Licensed advisor</p>
            </article>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-2xl font-black text-navy">Policy snapshots</h2>
            <div className="mt-5 space-y-3">
              {policies.map((policy) => (
                <article key={policy.policyId} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-lg font-bold text-navy">{policy.title}</p>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{policy.status}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">Policy ID: {policy.policyId}</p>
                  <p className="text-sm text-slate-600">{policy.renewalText}</p>
                </article>
              ))}
            </div>
          </div>

          <aside className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-2xl font-black text-navy">Profile settings</h2>
            <form className="mt-5 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                Full name
                <input defaultValue={profile.fullName} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </label>
              <label className="block text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                Phone
                <input defaultValue={profile.phone} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </label>
              <label className="block text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                Email
                <input defaultValue={profile.email} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </label>
              <button type="button" className="w-full rounded-full bg-navy px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white">
                Save profile
              </button>
            </form>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link href="/agent/dashboard" className="rounded-xl border border-slate-300 px-3 py-2 text-center text-xs font-bold uppercase tracking-[0.12em] text-slate-700">
                Agent dashboard
              </Link>
              <Link href="/leads/dashboard" className="rounded-xl border border-slate-300 px-3 py-2 text-center text-xs font-bold uppercase tracking-[0.12em] text-slate-700">
                Lead dashboard
              </Link>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
