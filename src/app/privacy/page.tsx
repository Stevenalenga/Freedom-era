export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-16 text-slate-800">
      <div className="container-shell">
        <article className="mx-auto max-w-4xl rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft md:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-navy/80">Privacy policy</p>
          <h1 className="mt-3 text-4xl font-bold text-navy">Privacy and data protection</h1>

          <div className="mt-8 space-y-6 text-base leading-7 text-slate-600">
            <p>
              We respect your privacy and process personal information only for the purposes described in this policy. Information may be used to evaluate inquiries, determine suitability, and coordinate communication with an authorized advisor.
            </p>
            <p>
              We retain consent records, contact details, and lead information in a secure environment. Access is limited to individuals who require it for business operations, legal compliance, or service eligibility review.
            </p>
            <p>
              You may request to review, update, or delete information subject to applicable law and legitimate business requirements. Contact information for that request can be provided through the approved business contact on the public website or after successful qualification.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}
