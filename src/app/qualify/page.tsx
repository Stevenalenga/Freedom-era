import { QualifyForm } from '@/components/qualify-form';

export default function QualifyPage() {
  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-12 text-slate-800 md:py-16">
      <div className="container-shell max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-700">Find your fit</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-navy">Tell us what you need</h1>
        <p className="mb-8 mt-4 text-base leading-7 text-slate-600">
          Answer a few short questions so a licensed agent can prepare the right options before they reach out.
        </p>
        <QualifyForm />
      </div>
    </main>
  );
}
