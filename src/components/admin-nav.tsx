import Link from 'next/link';
import { signOut } from '@/auth';

export function AdminNav() {
  async function logout() {
    'use server';
    await signOut({ redirectTo: '/admin/login' });
  }

  return (
    <nav className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold">
      <Link href="/admin/leads" className="text-navy hover:underline">Leads</Link>
      <Link href="/admin/questions" className="text-navy hover:underline">Questions</Link>
      <Link href="/admin/settings" className="text-navy hover:underline">Settings</Link>
      <form action={logout} className="ml-auto">
        <button type="submit" className="text-slate-600 hover:underline">Sign out</button>
      </form>
    </nav>
  );
}
