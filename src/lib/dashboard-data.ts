import { RowDataPacket } from 'mysql2';
import { queryRows } from '@/lib/db';

export type AgentStat = {
  label: string;
  value: string;
  delta: string;
};

export type AgentLead = {
  name: string;
  product: string;
  state: string;
  status: string;
};

export type PipelineStage = {
  stage: string;
  count: number;
  tone: string;
};

export type LeadQueueRow = {
  name: string;
  source: string;
  product: string;
  owner: string;
  status: string;
};

export type ProfileSummary = {
  fullName: string;
  phone: string;
  email: string;
  preferredContactWindow: string;
  assignedAgent: string;
};

export type ProfilePolicy = {
  title: string;
  policyId: string;
  status: string;
  renewalText: string;
};

type AgentStatsRow = RowDataPacket & {
  new_leads: number;
  contacted: number;
  enrollments: number;
  avg_response_minutes: number | null;
};

type LeadRow = RowDataPacket & {
  name: string;
  product: string;
  state: string;
  status: string;
  source: string;
  owner: string;
};

type PipelineRow = RowDataPacket & {
  status: string;
  total: number;
};

type ProfileRow = RowDataPacket & {
  full_name: string;
  phone: string;
  email: string;
  preferred_contact_window: string;
  assigned_agent: string;
};

type PolicyRow = RowDataPacket & {
  title: string;
  policy_code: string;
  status: string;
  renewal_date: string | null;
};

const leadToneMap: Record<string, string> = {
  New: 'bg-sky-50 text-sky-700',
  Contacted: 'bg-indigo-50 text-indigo-700',
  Qualified: 'bg-amber-50 text-amber-700',
  Closed: 'bg-emerald-50 text-emerald-700',
};

export async function getAgentDashboardData(agentSlug = 'lilian-agembo') {
  const statsRows = await queryRows<AgentStatsRow>(
    `
      SELECT
        SUM(CASE WHEN l.status = 'New' THEN 1 ELSE 0 END) AS new_leads,
        SUM(CASE WHEN l.status = 'Contacted' THEN 1 ELSE 0 END) AS contacted,
        SUM(CASE WHEN l.status = 'Closed' THEN 1 ELSE 0 END) AS enrollments,
        ROUND(AVG(l.response_minutes), 0) AS avg_response_minutes
      FROM leads l
      INNER JOIN agents a ON a.id = l.assigned_agent_id
      WHERE a.slug = ?
    `,
    [agentSlug],
  );

  const leadRows = await queryRows<LeadRow>(
    `
      SELECT
        l.full_name AS name,
        l.product,
        l.state,
        l.status,
        l.source,
        a.full_name AS owner
      FROM leads l
      INNER JOIN agents a ON a.id = l.assigned_agent_id
      WHERE a.slug = ?
      ORDER BY l.created_at DESC
      LIMIT 8
    `,
    [agentSlug],
  );

  const statSource = statsRows[0] || { new_leads: 0, contacted: 0, enrollments: 0, avg_response_minutes: null };

  const stats: AgentStat[] = [
    { label: 'New leads', value: `${statSource.new_leads || 0}`, delta: 'from your queue' },
    { label: 'Contacted', value: `${statSource.contacted || 0}`, delta: 'active outreach' },
    { label: 'Enrollments', value: `${statSource.enrollments || 0}`, delta: 'closed policies' },
    {
      label: 'Avg. response time',
      value: `${statSource.avg_response_minutes ?? 0}m`,
      delta: 'lead to first contact',
    },
  ];

  const recentLeads: AgentLead[] = leadRows.map((row) => ({
    name: row.name,
    product: row.product,
    state: row.state,
    status: row.status,
  }));

  return { stats, recentLeads };
}

export async function getLeadDashboardData() {
  const pipelineRows = await queryRows<PipelineRow>(
    `
      SELECT l.status, COUNT(*) AS total
      FROM leads l
      GROUP BY l.status
      ORDER BY FIELD(l.status, 'New', 'Contacted', 'Qualified', 'Closed')
    `,
  );

  const leadRows = await queryRows<LeadRow>(
    `
      SELECT
        l.full_name AS name,
        l.source,
        l.product,
        a.full_name AS owner,
        l.status,
        l.state
      FROM leads l
      INNER JOIN agents a ON a.id = l.assigned_agent_id
      ORDER BY l.created_at DESC
      LIMIT 20
    `,
  );

  const pipeline: PipelineStage[] = pipelineRows.map((row) => ({
    stage: row.status,
    count: row.total,
    tone: leadToneMap[row.status] || 'bg-slate-50 text-slate-700',
  }));

  const leadQueue: LeadQueueRow[] = leadRows.map((row) => ({
    name: row.name,
    source: row.source,
    product: row.product,
    owner: row.owner,
    status: row.status,
  }));

  return { pipeline, leadQueue };
}

export async function getUserProfileData(userId = 1) {
  const profileRows = await queryRows<ProfileRow>(
    `
      SELECT
        u.full_name,
        u.phone,
        u.email,
        u.preferred_contact_window,
        a.full_name AS assigned_agent
      FROM users u
      LEFT JOIN agents a ON a.id = u.assigned_agent_id
      WHERE u.id = ?
      LIMIT 1
    `,
    [userId],
  );

  const policyRows = await queryRows<PolicyRow>(
    `
      SELECT
        p.title,
        p.policy_code,
        p.status,
        DATE_FORMAT(p.renewal_date, '%Y-%m-%d') AS renewal_date
      FROM policies p
      WHERE p.user_id = ?
      ORDER BY p.renewal_date ASC
    `,
    [userId],
  );

  const fallbackProfile: ProfileSummary = {
    fullName: 'Member Name',
    phone: '(555) 010-2727',
    email: 'member@example.com',
    preferredContactWindow: 'Weekdays, 10am-2pm',
    assignedAgent: 'Unassigned',
  };

  const profileRow = profileRows[0];
  const profile: ProfileSummary = profileRow
    ? {
        fullName: profileRow.full_name,
        phone: profileRow.phone,
        email: profileRow.email,
        preferredContactWindow: profileRow.preferred_contact_window,
        assignedAgent: profileRow.assigned_agent || 'Unassigned',
      }
    : fallbackProfile;

  const policies: ProfilePolicy[] = policyRows.map((row) => ({
    title: row.title,
    policyId: row.policy_code,
    status: row.status,
    renewalText: row.renewal_date ? `Renews on ${row.renewal_date}` : 'Renewal date not set',
  }));

  return { profile, policies };
}
