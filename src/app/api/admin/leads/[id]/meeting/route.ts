import { NextRequest, NextResponse } from 'next/server';
import type { MeetingStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { parseId, requireAdmin } from '@/lib/admin-guard';
import { meetingActionSchema } from '@/lib/validation';

type Params = { params: Promise<{ id: string }> };

const ALLOWED_FROM: Record<string, MeetingStatus[]> = {
  offer: ['None', 'Declined'],
  'mark-booked': ['None', 'Offered'],
  accept: ['Booked', 'Offered'],
  decline: ['Booked', 'Offered', 'Accepted'],
  complete: ['Accepted'],
};

const NEXT_STATUS: Record<string, MeetingStatus> = {
  offer: 'Offered',
  'mark-booked': 'Booked',
  accept: 'Accepted',
  decline: 'Declined',
  complete: 'Completed',
};

export async function POST(request: NextRequest, { params }: Params) {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  const leadId = parseId((await params).id);
  if (!leadId) return NextResponse.json({ error: 'Invalid lead id.' }, { status: 400 });

  const parsed = meetingActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' }, { status: 400 });
  }
  const { action, meetingAt, notes } = parsed.data;

  const lead = await prisma.lead.findUnique({ where: { id: leadId }, select: { meetingStatus: true } });
  if (!lead) return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });

  if (!ALLOWED_FROM[action].includes(lead.meetingStatus)) {
    return NextResponse.json({ error: `Cannot ${action} when meeting status is ${lead.meetingStatus}.` }, { status: 409 });
  }
  if (action === 'accept' && !meetingAt) {
    return NextResponse.json({ error: 'meetingAt is required to accept a meeting.' }, { status: 400 });
  }

  const nextStatus = NEXT_STATUS[action];
  const calendly = process.env.NEXT_PUBLIC_CALENDLY_URL || null;

  await prisma.$transaction(async (tx) => {
    await tx.lead.update({
      where: { id: leadId },
      data: {
        meetingStatus: nextStatus,
        ...(meetingAt ? { meetingAt } : {}),
        ...(notes !== undefined ? { meetingNotes: notes } : {}),
        ...(action === 'offer' ? { lastContactedAt: new Date() } : {}),
      },
    });
    await tx.leadActivity.create({
      data: {
        leadId,
        adminId: guard.admin.adminId,
        type: `meeting_${nextStatus.toLowerCase()}`,
        note: notes || null,
      },
    });
  });

  return NextResponse.json({ success: true, meetingStatus: nextStatus, calendlyUrl: action === 'offer' ? calendly : undefined });
}
