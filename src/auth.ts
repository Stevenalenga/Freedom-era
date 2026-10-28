import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { authConfig } from '@/auth.config';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rate-limit';

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) {
          return null;
        }

        if (!rateLimit(`login:${parsed.data.email}`, 10, 15 * 60 * 1000)) {
          return null;
        }

        const admin = await prisma.adminUser.findUnique({ where: { email: parsed.data.email } });
        if (!admin) {
          return null;
        }

        const valid = await bcrypt.compare(parsed.data.password, admin.passwordHash);
        if (!valid) {
          return null;
        }

        return { id: String(admin.id), email: admin.email, name: admin.name, role: admin.role };
      },
    }),
  ],
});
