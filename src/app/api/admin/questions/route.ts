import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin-guard';
import { questionSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  const questions = await prisma.scoreQuestion.findMany({
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    include: { options: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] } },
  });
  return NextResponse.json({ questions });
}

export async function POST(request: NextRequest) {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  const parsed = questionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' }, { status: 400 });
  }
  const { options, ...data } = parsed.data;

  if (await prisma.scoreQuestion.findUnique({ where: { key: data.key } })) {
    return NextResponse.json({ error: 'A question with this key already exists.' }, { status: 409 });
  }

  const created = await prisma.scoreQuestion.create({
    data: {
      ...data,
      options: { create: options.map(({ label, points, sortOrder, active }) => ({ label, points, sortOrder, active })) },
    },
    select: { id: true },
  });
  return NextResponse.json({ success: true, id: created.id }, { status: 201 });
}
