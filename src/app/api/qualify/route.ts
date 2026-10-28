import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolveAssignedAgentId } from '@/lib/agents';
import { rateLimit } from '@/lib/rate-limit';
import { computeScore, computeSegment, DEFAULT_THRESHOLDS, MACHO_QUESTION_KEYS, tierForScore } from '@/lib/scoring';
import { qualifySubmissionSchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (!rateLimit(`qualify:${ip}`, 5, 10 * 60 * 1000)) {
      return NextResponse.json({ error: 'Too many submissions. Please try again later.' }, { status: 429 });
    }

    const parsed = qualifySubmissionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid submission.' }, { status: 400 });
    }
    const input = parsed.data;

    const [questions, settings] = await Promise.all([
      prisma.scoreQuestion.findMany({
        where: { active: true },
        include: { options: { where: { active: true } } },
      }),
      prisma.scoringSetting.findUnique({ where: { id: 1 } }),
    ]);

    // Validate answers against active questions/options (reject tampering).
    const selected = new Map<number, number[]>();
    for (const answer of input.answers) {
      const question = questions.find((q) => q.id === answer.questionId);
      if (!question || selected.has(question.id)) {
        return NextResponse.json({ error: 'Invalid answers.' }, { status: 400 });
      }
      const optionIds = [...new Set(answer.optionIds)];
      const validIds = new Set(question.options.map((o) => o.id));
      if (optionIds.some((id) => !validIds.has(id)) || (question.type === 'single' && optionIds.length > 1)) {
        return NextResponse.json({ error: 'Invalid answers.' }, { status: 400 });
      }
      selected.set(question.id, optionIds);
    }

    for (const question of questions) {
      if (question.required && !(selected.get(question.id)?.length)) {
        return NextResponse.json({ error: 'Please answer all required questions.' }, { status: 400 });
      }
    }

    const score = computeScore(
      questions.map((q) => ({
        id: q.id,
        weight: q.weight,
        multi: q.type === 'multi',
        options: q.options.map((o) => ({ id: o.id, points: o.points })),
      })),
      selected,
    );
    const tier = tierForScore(
      score,
      settings ? { hot: settings.hotThreshold, warm: settings.warmThreshold } : DEFAULT_THRESHOLDS,
    );

    const machoPoints = new Map<string, number>();
    for (const question of questions) {
      if (!(MACHO_QUESTION_KEYS as readonly string[]).includes(question.key)) continue;
      const chosenId = selected.get(question.id)?.[0];
      const option = question.options.find((o) => o.id === chosenId);
      if (option) machoPoints.set(question.key, option.points);
    }
    const segment = computeSegment(machoPoints);

    const fullName = `${input.firstName} ${input.lastName}`;
    const assignedAgentId = await resolveAssignedAgentId(input.agentSlug);

    // Product comes from the "product_interest" question when present.
    const productQuestion = questions.find((q) => q.key === 'product_interest');
    const productOptionId = productQuestion ? selected.get(productQuestion.id)?.[0] : undefined;
    const product = productQuestion?.options.find((o) => o.id === productOptionId)?.label ?? 'Final Expense';

    const lead = await prisma.$transaction(async (tx) => {
      await tx.user.upsert({
        where: { email: input.email },
        update: { fullName, phone: input.phone, assignedAgentId },
        create: { fullName, email: input.email, phone: input.phone, assignedAgentId },
      });

      const created = await tx.lead.create({
        data: {
          fullName,
          email: input.email,
          phone: input.phone,
          source: 'Qualify Form',
          product: product.slice(0, 80),
          state: (input.state || 'NA').toUpperCase().slice(0, 2),
          assignedAgentId,
          score,
          scoreTier: tier,
          scoredAt: new Date(),
          segment,
        },
        select: { id: true },
      });

      const rows = [...selected.entries()].flatMap(([questionId, optionIds]) => {
        const question = questions.find((q) => q.id === questionId)!;
        return optionIds.map((optionId) => {
          const option = question.options.find((o) => o.id === optionId)!;
          return {
            leadId: created.id,
            questionId,
            optionId,
            questionText: question.text,
            optionLabel: option.label,
            pointsAwarded: option.points * question.weight,
          };
        });
      });
      if (rows.length > 0) {
        await tx.leadAnswer.createMany({ data: rows });
      }

      await tx.leadActivity.create({
        data: { leadId: created.id, type: 'lead_created', note: 'Submitted qualification questionnaire' },
      });

      return created;
    });

    // Score is intentionally NOT returned.
    return NextResponse.json({ success: true, leadId: lead.id });
  } catch (error) {
    console.error('Qualify submit failed', error);
    return NextResponse.json({ error: 'Unable to save your answers right now. Please try again shortly.' }, { status: 500 });
  }
}
