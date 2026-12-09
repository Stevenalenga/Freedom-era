type LogoProps = {
  className?: string;
  showWordmark?: boolean;
};

export function Logo({ className, showWordmark = true }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ''}`}>
      <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0" aria-hidden="true">
        <path fill="#0F172A" d="M32 2.2 58 12.4v19.2C58 47.6 47.6 56.6 32 62 16.4 56.6 6 47.6 6 31.6V12.4L32 2.2z" />
        <path fill="#C7A25A" d="M32 16.5 49 33.5h-8.6L32 25.6 23.6 33.5H15z" />
        <path fill="#C7A25A" d="M16.5 37.5h31v4.6h-31z" />
        <path fill="#C7A25A" d="M21 45h22v4.6H21z" />
      </svg>
      {showWordmark ? (
        <span className="text-[1.05rem] font-black leading-none tracking-tight text-navy max-[380px]:sr-only">
          Freedom<span className="text-gold">Era</span>
        </span>
      ) : null}
    </span>
  );
}
