import Link from 'next/link';
import { Logo } from '@/components/logo';
import { isLoggedIn } from '@/lib/session';

export async function SiteFooter() {
  const loggedIn = await isLoggedIn();
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="container-shell py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <Logo />
            <p className="mt-3 text-sm leading-6 text-slate-600">
              What would you do today if you lost your paycheck? Would your family be okay? Get licensed-agent matching for life, health, and retirement coverage before you need it.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">Learn</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              <li>
                <Link href="/coverage" className="hover:text-navy">Coverage Basics</Link>
              </li>
              <li>
                <Link href="/review" className="hover:text-navy">Project Review Center</Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-navy">Book a Consultation</Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">Company</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              <li>
                <Link href="/privacy" className="hover:text-navy">Privacy Notice</Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-navy">Terms of Service</Link>
              </li>
              <li>
                <Link href="/agent/dashboard" className="hover:text-navy">Agent Dashboard</Link>
              </li>
              {loggedIn ? (
                <li>
                  <Link href="/profile" className="hover:text-navy">User Profile</Link>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-8 space-y-3 border-t border-slate-200 pt-6 text-xs leading-5 text-slate-500">
          <p>
            Insurance products are subject to underwriting, availability, policy limitations, and state eligibility rules. A licensed agent may contact you after form submission.
          </p>
          <p>
            This site provides educational information and matching services and does not provide legal, tax, or investment advice.
          </p>
        </div>
      </div>
    </footer>
  );
}