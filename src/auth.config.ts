import type { NextAuthConfig } from 'next-auth';

const PROTECTED_PREFIXES = ['/admin', '/leads/dashboard', '/agent/dashboard', '/profile'];

// Edge-safe config (no Prisma/bcrypt) shared by middleware and the full auth setup.
export const authConfig = {
  pages: { signIn: '/admin/login' },
  session: { strategy: 'jwt', maxAge: 60 * 60 * 8 },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isLoggedIn = Boolean(auth?.user);

      if (pathname === '/admin/login') {
        return true;
      }

      if (pathname.startsWith('/api/admin')) {
        return isLoggedIn;
      }

      if (PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
        return isLoggedIn;
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.adminId = Number(user.id);
        token.role = (user as { role?: string }).role ?? 'admin';
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string; role?: string }).id = String(token.adminId ?? '');
        (session.user as { id?: string; role?: string }).role = String(token.role ?? 'admin');
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
