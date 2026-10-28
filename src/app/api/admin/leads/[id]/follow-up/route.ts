import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseId, requireAdmin } from '@/lib/admin-guard';
import { followUpSchema } from '@/lib/validation';

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  const leadId = parseId((await params).id);
  if (!leadId) return NextResponse.json({ error: 'Invalid lead id.' }, { status: 400 });

  const parsed = followUpSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' }, { status: 400 });
  }
  const { note, nextFollowUpAt, markContacted } = parsed.data;

  const lead = await prisma.lead.findUnique({ where: { id: leadId }, select: { status: true } });
  if (!lead) return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });

  await prisma.$transaction(async (tx) => {
    await tx.lead.update({
      where: { id: leadId },
      data: {
        lastContactedAt: new Date(),
        ...(nextFollowUpAt !== undefined ? { nextFollowUpAt } : {}),
        ...(markContacted !== false && lead.status === 'New' ? { status: 'Contacted' } : {}),
      },
    });
    await tx.leadActivity.create({
      data: { leadId, adminId: guard.admin.adminId, type: 'follow_up', note: note || null },
    });
  });

  return NextResponse.json({ success: true });
}
