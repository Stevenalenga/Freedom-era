import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type LeadPayload = {
  fullName?: string;
  email?: string;
  phone?: string;
  product?: string;
  state?: string;
  source?: string;
  agentSlug?: string;
};

function normalizeText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function resolveAssignedAgentId(agentSlug?: string): Promise<number> {
  if (agentSlug) {
    const matchingAgent = await prisma.agent.findUnique({
      where: { slug: agentSlug },
      select: { id: true },
    });

    if (matchingAgent) {
      return matchingAgent.id;
    }
  }

  const defaultAgent = await prisma.agent.findFirst({
    orderBy: { id: 'asc' },
    select: { id: true },
  });

  if (defaultAgent) {
    return defaultAgent.id;
  }

  const bootstrapAgent = await prisma.agent.create({
    data: {
      slug: 'default-agent',
      fullName: 'Default Agent',
      email: 'default-agent@freedom-era.local',
      phone: '(000) 000-0000',
    },
    select: { id: true },
  });

  return bootstrapAgent.id;
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as LeadPayload;

    const fullName = normalizeText(payload.fullName);
    const email = normalizeText(payload.email).toLowerCase();
    const phone = normalizeText(payload.phone);
    const product = normalizeText(payload.product) || 'Final Expense';
    const state = normalizeText(payload.state).toUpperCase() || 'NA';
    const source = normalizeText(payload.source) || 'Agent Dashboard';
    const agentSlug = normalizeText(payload.agentSlug);

    if (!fullName || !phone) {
      return NextResponse.json({ error: 'Full name and phone are required.' }, { status: 400 });
    }

    if (email && !isValidEmail(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }

    const assignedAgentId = await resolveAssignedAgentId(agentSlug || undefined);

    const lead = await prisma.lead.create({
      data: {
        fullName,
        email: email || null,
        phone,
        product,
        state: state.slice(0, 2),
        source,
        assignedAgentId,
      },
      select: {
        id: true,
      },
    });

    return NextResponse.json({ success: true, leadId: lead.id });
  } catch (error) {
    console.error('Lead intake failed', error);
    return NextResponse.json({ error: 'Unable to save lead right now. Please try again shortly.' }, { status: 500 });
  }
}
