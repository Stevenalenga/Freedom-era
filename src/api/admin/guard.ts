import { NextResponse } from 'next/server';
import { auth } from '@/auth';

export type AdminSession = { adminId: number | null };

/** Returns the admin session, or a 401 response. Route handlers must not rely on middleware alone. */
export async function requireAdmin(): Promise<{ admin: AdminSession } | { response: NextResponse }> {
  const session = await auth();
  if (!session?.user) {
    return { response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  const id = Number((session.user as { id?: string }).id);
  return { admin: { adminId: Number.isFinite(id) && id > 0 ? id : null } };
}

export function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
