import { prisma } from '@/lib/prisma';

export async function resolveAssignedAgentId(agentSlug?: string): Promise<number> {
  if (agentSlug) {
    const match = await prisma.agent.findUnique({ where: { slug: agentSlug }, select: { id: true } });
    if (match) {
      return match.id;
    }
  }

  const defaultAgent = await prisma.agent.findFirst({ orderBy: { id: 'asc' }, select: { id: true } });
  if (defaultAgent) {
    return defaultAgent.id;
  }

  const bootstrap = await prisma.agent.create({
    data: {
      slug: 'default-agent',
      fullName: 'Default Agent',
      email: 'default-agent@freedom-era.local',
      phone: '(000) 000-0000',
    },
    select: { id: true },
  });
  return bootstrap.id;
}
