import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// Public endpoint: intentionally omits points, weights and thresholds.
export async function GET() {
  try {
    const questions = await prisma.scoreQuestion.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        text: true,
        type: true,
        required: true,
        options: {
          where: { active: true },
          orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
          select: { id: true, label: true },
        },
      },
    });

    return NextResponse.json({ questions });
  } catch (error) {
    console.error('Load qualify questions failed', error);
    return NextResponse.json({ error: 'Unable to load questions right now.' }, { status: 500 });
  }
}
