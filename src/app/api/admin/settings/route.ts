import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin-guard';
import { settingsSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  const settings = await prisma.scoringSetting.findUnique({ where: { id: 1 } });
  return NextResponse.json({ hotThreshold: settings?.hotThreshold ?? 70, warmThreshold: settings?.warmThreshold ?? 40 });
}

export async function PUT(request: NextRequest) {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  const parsed = settingsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' }, { status: 400 });
  }

  await prisma.scoringSetting.upsert({
    where: { id: 1 },
    update: parsed.data,
    create: { id: 1, ...parsed.data },
  });
  return NextResponse.json({ success: true });
}
