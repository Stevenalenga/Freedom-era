import NextAuth from 'next-auth';
import { authConfig } from '@/auth.config';

export default NextAuth(authConfig).auth;

export const config = {
  matcher: ['/admin/:path*', '/leads/dashboard/:path*', '/agent/dashboard/:path*', '/api/admin/:path*', '/profile', '/profile/:path*'],
};
