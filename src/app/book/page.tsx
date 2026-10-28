import Link from 'next/link';

export default function BookPage() {
  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-16 text-slate-800">
      <div className="container-shell">
        <div className="mx-auto max-w-4xl rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft md:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-700">Every day without coverage is a risk</p>
          <h1 className="mt-3 text-4xl font-bold text-navy">Schedule now — waiting does not protect your family.</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
            If your paycheck stopped today, bills would not pause. Book a consultation and get a plan in motion before that question becomes real.
          </p>

          <div className="mt-10 rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 p-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-navy text-xl font-bold text-white">✓</div>
            <h2 className="mt-5 text-2xl font-bold text-navy">Booking is ready for your Calendly integration</h2>
            <p className="mt-3 text-base leading-7 text-slate-600">
              Replace this placeholder with your embedded Calendly widget or redirect to a secure scheduling URL when the environment is configured.
            </p>
            <Link href="/agent/get-started" className="primary-btn mt-6">Return to Qualification</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
