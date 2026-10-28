export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-16 text-slate-800">
      <div className="container-shell">
        <article className="mx-auto max-w-4xl rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft md:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-navy/80">Terms</p>
          <h1 className="mt-3 text-4xl font-bold text-navy">Terms and disclosures</h1>

          <div className="mt-8 space-y-6 text-base leading-7 text-slate-600">
            <p>
              This website is intended to provide educational information regarding life insurance options and qualify visitors for a consultation with an authorized insurance advisor. It does not constitute legal, financial, or insurance advice.
            </p>
            <p>
              Any coverage recommendation is subject to underwriting, eligibility, and applicable state rules. Product availability and specific terms can vary by jurisdiction and underwriting guidelines.
            </p>
            <p>
              By submitting information through this website, you acknowledge that you are requesting contact for informational and qualification purposes and that you may be contacted in relation to your inquiry in accordance with applicable consent and communication laws.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}
