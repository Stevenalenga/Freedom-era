import Link from 'next/link';
import { LeadForm } from '@/components/lead-form';

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-12 text-slate-800 md:py-16">
      <div className="container-shell grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-start">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-700">Today still counts</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-navy">If you lost your paycheck today, would your family be okay?</h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Do not wait for a worst-case day. Complete this form now so a licensed agent can help you put income protection in place.
          </p>

          <div className="mt-8 space-y-3 rounded-2xl bg-slate-50 p-5">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">What you will get</h2>
            <ul className="space-y-2 text-sm leading-6 text-slate-700">
              <li>Personalized product matching based on your goals</li>
              <li>Eligibility review for your state and preferred products</li>
              <li>Direct support from a licensed advisor</li>
            </ul>
          </div>

          <div className="mt-8">
            <Link href="/agent/dashboard" className="text-sm font-semibold text-navy hover:underline">
              Already an agent? Open dashboard.
            </Link>
          </div>
        </section>

        <LeadForm
          title="Tell us about your coverage goals"
          subtitle="This form follows a licensed-agent contact workflow and consent capture."
        />
      </div>
    </main>
  );
}
