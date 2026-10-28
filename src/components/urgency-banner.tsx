import Link from 'next/link';

export function UrgencyBanner() {
  return (
    <div className="border-b border-red-900/30 bg-[#7a1d1d] text-white">
      <div className="container-shell flex flex-col items-start justify-between gap-3 py-3 sm:flex-row sm:items-center">
        <p className="text-sm font-semibold leading-6 sm:text-[0.95rem]">
          What would you do today if you lost your paycheck? Would your family be okay?
        </p>
        <Link
          href="/qualify"
          className="shrink-0 rounded-full bg-white px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-[#7a1d1d] transition hover:bg-red-50"
        >
          Protect them now
        </Link>
      </div>
    </div>
  );
}
