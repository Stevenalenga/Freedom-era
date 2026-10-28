import { RowDataPacket } from 'mysql2';
import { queryRows } from '@/lib/db';

export type AdminLead = {
  id: number;
  name: string;
  email: string | null;
  phone: string;
  product: string;
  state: string;
  source: string;
  owner: string;
  status: string;
  score: number | null;
  tier: 'Hot' | 'Warm' | 'Cold' | null;
  segment: string | null;
  meetingStatus: string;
  meetingAt: string | null;
  nextFollowUpAt: string | null;
  lastContactedAt: string | null;
  followUpDue: boolean;
  createdAt: string;
  answers: { question: string; answer: string; points: number }[];
  activities: { type: string; note: string | null; at: string; admin: string | null }[];
};

export type LeadFilters = {
  tier?: string;
  status?: string;
  meetingStatus?: string;
  segment?: string;
};

type LeadRow = RowDataPacket & {
  id: number;
  full_name: string;
  email: string | null;
  phone: string;
  product: string;
  state: string;
  source: string;
  owner: string;
  status: string;
  score: number | null;
  score_tier: 'Hot' | 'Warm' | 'Cold' | null;
  segment: string | null;
  meeting_status: string;
  meeting_at: Date | null;
  next_follow_up_at: Date | null;
  last_contacted_at: Date | null;
  created_at: Date;
};

type AnswerRow = RowDataPacket & { lead_id: number; question_text: string; option_label: string; points_awarded: number };
type ActivityRow = RowDataPacket & { lead_id: number; type: string; note: string | null; created_at: Date; admin_name: string | null };

const TIERS = ['Hot', 'Warm', 'Cold'];
const STATUSES = ['New', 'Contacted', 'Qualified', 'Closed'];
const MEETING_STATUSES = ['None', 'Offered', 'Booked', 'Accepted', 'Declined', 'Completed'];

const iso = (value: Date | null) => (value ? new Date(value).toISOString() : null);

/** Highest score first (unscored last), then soonest follow-up, then newest. */
export async function getPrioritisedLeads(filters: LeadFilters = {}, limit = 100): Promise<AdminLead[]> {
  const where: string[] = [];
  const params: unknown[] = [];

  if (filters.tier && TIERS.includes(filters.tier)) {
    where.push('l.score_tier = ?');
    params.push(filters.tier);
  }
  if (filters.status && STATUSES.includes(filters.status)) {
    where.push('l.status = ?');
    params.push(filters.status);
  }
  if (filters.meetingStatus && MEETING_STATUSES.includes(filters.meetingStatus)) {
    where.push('l.meeting_status = ?');
    params.push(filters.meetingStatus);
  }
  if (filters.segment === 'MACHO' || filters.segment === 'NINJA') {
    where.push('l.segment = ?');
    params.push(filters.segment);
  }

  const rows = await queryRows<LeadRow>(
    `SELECT l.id, l.full_name, l.email, l.phone, l.product, l.state, l.source, a.full_name AS owner,
            l.status, l.score, l.score_tier, l.segment, l.meeting_status, l.meeting_at,
            l.next_follow_up_at, l.last_contacted_at, l.created_at
       FROM leads l
       JOIN agents a ON a.id = l.assigned_agent_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY (l.score IS NULL) ASC, l.score DESC,
               (l.next_follow_up_at IS NULL) ASC, l.next_follow_up_at ASC,
               l.created_at DESC
      LIMIT ?`,
    [...params, limit],
  );

  if (rows.length === 0) {
    return [];
  }

  const ids = rows.map((row) => row.id);
  const [answerRows, activityRows] = await Promise.all([
    queryRows<AnswerRow>(
      'SELECT lead_id, question_text, option_label, points_awarded FROM lead_answers WHERE lead_id IN (?) ORDER BY id',
      [ids],
    ),
    queryRows<ActivityRow>(
      `SELECT la.lead_id, la.type, la.note, la.created_at, au.name AS admin_name
         FROM lead_activities la LEFT JOIN admin_users au ON au.id = la.admin_id
        WHERE la.lead_id IN (?) ORDER BY la.created_at DESC, la.id DESC`,
      [ids],
    ),
  ]);

  const now = Date.now();
  return rows.map((row) => ({
    id: row.id,
    name: row.full_name,
    email: row.email,
    phone: row.phone,
    product: row.product,
    state: row.state,
    source: row.source,
    owner: row.owner,
    status: row.status,
    score: row.score,
    tier: row.score_tier,
    segment: row.segment,
    meetingStatus: row.meeting_status,
    meetingAt: iso(row.meeting_at),
    nextFollowUpAt: iso(row.next_follow_up_at),
    lastContactedAt: iso(row.last_contacted_at),
    followUpDue: row.next_follow_up_at !== null && new Date(row.next_follow_up_at).getTime() <= now && row.status !== 'Closed',
    createdAt: new Date(row.created_at).toISOString(),
    answers: answerRows
      .filter((a) => a.lead_id === row.id)
      .map((a) => ({ question: a.question_text, answer: a.option_label, points: a.points_awarded })),
    activities: activityRows
      .filter((a) => a.lead_id === row.id)
      .slice(0, 10)
      .map((a) => ({ type: a.type, note: a.note, at: new Date(a.created_at).toISOString(), admin: a.admin_name })),
  }));
}

export function suggestedAction(lead: Pick<AdminLead, 'tier' | 'status' | 'meetingStatus'>): string {
  if (lead.status === 'Closed') return 'Closed';
  if (lead.meetingStatus === 'Booked') return 'Review and accept the booked meeting';
  if (lead.meetingStatus === 'Accepted') return 'Prepare for meeting';
  switch (lead.tier) {
    case 'Hot':
      return 'Call now and send the booking link';
    case 'Warm':
      return 'Follow up within 48 hours';
    case 'Cold':
      return 'Add to nurture sequence';
    default:
      return 'Unscored lead: review manually';
  }
}
