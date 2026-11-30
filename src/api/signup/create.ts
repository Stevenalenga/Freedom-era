import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolveAssignedAgentId } from '@/lib/agents';

type SignupPayload = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  zipCode?: string;
  productInterest?: string;
  source?: string;
  agentSlug?: string;
  consentToContact?: boolean;
};

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as SignupPayload;

    const firstName = normalizeText(payload.firstName);
    const lastName = normalizeText(payload.lastName);
    const email = normalizeText(payload.email).toLowerCase();
    const phone = normalizeText(payload.phone);

    if (!firstName || !lastName || !email || !phone) {
      return NextResponse.json({ error: 'First name, last name, email, and phone are required.' }, { status: 400 });
    }

    if (!payload.consentToContact) {
      return NextResponse.json({ error: 'Consent is required before submitting.' }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }

    const fullName = `${firstName} ${lastName}`;
    const assignedAgentId = await resolveAssignedAgentId(normalizeText(payload.agentSlug));
    const leadSource = normalizeText(payload.source) || 'Website Form';
    const product = normalizeText(payload.productInterest) || 'Final Expense';

    const savedUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { email },
        update: {
          fullName,
          phone,
          assignedAgentId,
        },
        create: {
          fullName,
          email,
          phone,
          assignedAgentId,
        },
        select: {
          id: true,
          email: true,
        },
      });

      await tx.lead.create({
        data: {
          fullName,
          email,
          phone,
          source: leadSource,
          product,
          state: 'NA',
          assignedAgentId,
        },
      });

      return user;
    });

    return NextResponse.json({
      success: true,
      userId: savedUser.id,
      email: savedUser.email,
    });
  } catch (error) {
    console.error('Signup submit failed', error);
    return NextResponse.json({ error: 'Unable to save signup right now. Please try again shortly.' }, { status: 500 });
  }
}
