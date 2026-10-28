import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseId, requireAdmin } from '@/lib/admin-guard';
import { questionSchema } from '@/lib/validation';

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  const questionId = parseId((await params).id);
  if (!questionId) return NextResponse.json({ error: 'Invalid question id.' }, { status: 400 });

  const parsed = questionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' }, { status: 400 });
  }
  const { options, ...data } = parsed.data;

  const existing = await prisma.scoreQuestion.findUnique({
    where: { id: questionId },
    include: { options: { select: { id: true } } },
  });
  if (!existing) return NextResponse.json({ error: 'Question not found.' }, { status: 404 });

  const duplicateKey = await prisma.scoreQuestion.findFirst({ where: { key: data.key, NOT: { id: questionId } } });
  if (duplicateKey) return NextResponse.json({ error: 'A question with this key already exists.' }, { status: 409 });

  const ownIds = new Set(existing.options.map((o) => o.id));
  if (options.some((o) => o.id !== undefined && !ownIds.has(o.id))) {
    return NextResponse.json({ error: 'Invalid option id.' }, { status: 400 });
  }
  const keptIds = new Set(options.flatMap((o) => (o.id ? [o.id] : [])));

  await prisma.$transaction(async (tx) => {
    await tx.scoreQuestion.update({ where: { id: questionId }, data });

    // Options are never deleted (answer history references them); removed ones are deactivated.
    const removed = [...ownIds].filter((id) => !keptIds.has(id));
    if (removed.length > 0) {
      await tx.scoreOption.updateMany({ where: { id: { in: removed } }, data: { active: false } });
    }

    for (const option of options) {
      const { id, ...fields } = option;
      if (id) {
        await tx.scoreOption.update({ where: { id }, data: fields });
      } else {
        await tx.scoreOption.create({ data: { ...fields, questionId } });
      }
    }
  });

  return NextResponse.json({ success: true });
}

// Deactivates rather than deletes so lead answer history is preserved.
export async function DELETE(_request: NextRequest, { params }: Params) {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  const questionId = parseId((await params).id);
  if (!questionId) return NextResponse.json({ error: 'Invalid question id.' }, { status: 400 });

  const result = await prisma.scoreQuestion.updateMany({ where: { id: questionId }, data: { active: false } });
  if (result.count === 0) return NextResponse.json({ error: 'Question not found.' }, { status: 404 });
  return NextResponse.json({ success: true });
}
