import { redirect } from 'next/navigation';
import { AuthError } from 'next-auth';
import { auth, signIn } from '@/auth';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const session = await auth();
  const { error, callbackUrl } = await searchParams;

  if (session?.user) {
    redirect('/admin/leads');
  }

  async function login(formData: FormData) {
    'use server';
    try {
      await signIn('credentials', {
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
        redirectTo: '/admin/leads',
      });
    } catch (err) {
      if (err instanceof AuthError) {
        redirect('/admin/login?error=1');
      }
      throw err;
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-16">
      <div className="mx-auto max-w-sm rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-soft">
        <h1 className="text-2xl font-bold text-navy">Admin sign in</h1>
        <form action={login} className="mt-4 space-y-3">
          <label className="block text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
            Email
            <input name="email" type="email" required autoComplete="username" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <label className="block text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
            Password
            <input name="password" type="password" required autoComplete="current-password" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </label>
          {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">Invalid email or password.</p>}
          {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
          <button type="submit" className="w-full rounded-full bg-navy px-5 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white hover:brightness-110">
            Sign in
          </button>
        </form>
      </div>
    </main>
  );
}
