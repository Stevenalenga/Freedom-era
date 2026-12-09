import Link from 'next/link';
import { Logo } from '@/components/logo';
import { isLoggedIn } from '@/lib/session';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Products', href: '/coverage' },
  { label: 'Find an Agent', href: '/agent/get-started' },
  { label: 'Learning Center', href: '/review' },
  { label: 'Profile', href: '/profile', requiresAuth: true },
  { label: 'Sign In', href: '/signup' },
];

export async function SiteHeader() {
  const loggedIn = await isLoggedIn();
  const visibleItems = navItems.filter((item) => !item.requiresAuth || loggedIn);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="container-shell flex h-16 items-center justify-between">
        <Link href="/" aria-label="Freedom Era" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {visibleItems.map((item) => (
            <Link key={item.label} href={item.href} className="text-sm font-semibold text-slate-700 transition hover:text-navy">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/qualify" className="rounded-full bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-red-500">
          Protect My Family
        </Link>
      </div>
    </header>
  );
}