import Link from 'next/link';
import { AdminNav } from '@/components/admin-nav';
import { LeadActions } from '@/components/lead-actions';
import { AdminLead, getPrioritisedLeads, suggestedAction } from '@/lib/admin-leads';

export const dynamic = 'force-dynamic';

const tierStyle: Record<string, string> = {
  Hot: 'bg-red-100 text-red-700',
  Warm: 'bg-amber-100 text-amber-700',
  Cold: 'bg-sky-100 text-sky-700',
};

const filterClass = (active: boolean) =>
  `rounded-full px-3 py-1 text-xs font-bold ${active ? 'bg-navy text-white' : 'border border-slate-300 text-slate-700'}`;

function href(current: Record<string, string | undefined>, key: string, value?: string) {
  const next = { ...current, [key]: value };
  const query = Object.entries(next)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`)
    .join('&');
  return `/admin/leads${query ? `?${query}` : ''}`;
}

const fmt = (value: string | null) => (value ? new Date(value).toLocaleString() : '-');

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string; status?: string; meeting?: string; segment?: string }>;
}) {
  const params = await searchParams;
  let leads: AdminLead[] = [];
  let loadError = false;

  try {
    leads = await getPrioritisedLeads({ tier: params.tier, status: params.status, meetingStatus: params.meeting, segment: params.segment });
  } catch (error) {
    console.error('Admin leads load failed', error);
    loadError = true;
  }

  const calendlyUrl = process.env.NEXT_PUBLIC_CALENDLY_URL || null;
  const current = { tier: params.tier, status: params.status, meeting: params.meeting, segment: params.segment };
  const dueCount = leads.filter((lead) => lead.followUpDue).length;

  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-10 text-slate-800">
      <div className="container-shell">
        <AdminNav />

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Prioritised leads</p>
              <h1 className="mt-1 text-3xl font-black text-navy">Lead queue by score</h1>
            </div>
            <p className="text-sm text-slate-600">{leads.length} leads{dueCount > 0 && ` - ${dueCount} follow-ups due`}</p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={href(current, 'tier')} className={filterClass(!params.tier)}>All tiers</Link>
            {['Hot', 'Warm', 'Cold'].map((tier) => (
              <Link key={tier} href={href(current, 'tier', tier)} className={filterClass(params.tier === tier)}>{tier}</Link>
            ))}
            <span className="mx-2 border-l border-slate-200" />
            <Link href={href(current, 'segment')} className={filterClass(!params.segment)}>All segments</Link>
            {['MACHO', 'NINJA'].map((segment) => (
              <Link key={segment} href={href(current, 'segment', segment)} className={filterClass(params.segment === segment)}>{segment}</Link>
            ))}
            <span className="mx-2 border-l border-slate-200" />
            <Link href={href(current, 'status')} className={filterClass(!params.status)}>All statuses</Link>
            {['New', 'Contacted', 'Qualified', 'Closed'].map((status) => (
              <Link key={status} href={href(current, 'status', status)} className={filterClass(params.status === status)}>{status}</Link>
            ))}
            <span className="mx-2 border-l border-slate-200" />
            <Link href={href(current, 'meeting')} className={filterClass(!params.meeting)}>Any meeting</Link>
            {['Offered', 'Booked', 'Accepted'].map((meeting) => (
              <Link key={meeting} href={href(current, 'meeting', meeting)} className={filterClass(params.meeting === meeting)}>{meeting}</Link>
            ))}
          </div>

          {loadError && <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">Unable to load leads. Check the database connection.</p>}

          <div className="mt-6 space-y-3">
            {leads.map((lead) => (
              <details key={lead.id} className="rounded-2xl border border-slate-200 p-4">
                <summary className="flex cursor-pointer flex-wrap items-center gap-3">
                  <span className="w-12 text-center text-2xl font-black text-navy">{lead.score ?? '-'}</span>
                  <span className={`rounded-full px-2 py-1 text-xs font-bold ${lead.tier ? tierStyle[lead.tier] : 'bg-slate-100 text-slate-600'}`}>{lead.tier ?? 'Unscored'}</span>
                  <span className="font-semibold text-navy">{lead.name}</span>
                  {lead.segment && <span className={`rounded-full px-2 py-1 text-xs font-bold ${lead.segment === 'MACHO' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-700'}`}>{lead.segment}</span>}
                  <span className="text-sm text-slate-600">{lead.product} - {lead.state}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold">{lead.status}</span>
                  {lead.meetingStatus !== 'None' && <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">Meeting {lead.meetingStatus}</span>}
                  {lead.followUpDue && <span className="rounded-full bg-red-600 px-2 py-1 text-xs font-bold text-white">Follow-up due</span>}
                  <span className="ml-auto text-xs text-slate-500">{suggestedAction(lead)}</span>
                </summary>

                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div className="space-y-1 text-sm text-slate-700">
                    <p><b>Phone:</b> {lead.phone}</p>
                    <p><b>Email:</b> {lead.email ?? '-'}</p>
                    <p><b>Source:</b> {lead.source} - <b>Owner:</b> {lead.owner}</p>
                    <p><b>Next follow-up:</b> {fmt(lead.nextFollowUpAt)}</p>
                    <p><b>Last contacted:</b> {fmt(lead.lastContactedAt)}</p>
                    <p><b>Meeting:</b> {lead.meetingStatus}{lead.meetingAt ? ` at ${fmt(lead.meetingAt)}` : ''}</p>
                    {lead.answers.length > 0 && (
                      <div className="pt-2">
                        <p className="font-bold">Answers</p>
                        <ul className="mt-1 space-y-1 text-xs">
                          {lead.answers.map((answer, index) => (
                            <li key={index}>{answer.question} <b>{answer.answer}</b> (+{answer.points})</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    <LeadActions leadId={lead.id} meetingStatus={lead.meetingStatus} status={lead.status} calendlyUrl={calendlyUrl} />
                    {lead.activities.length > 0 && (
                      <ul className="space-y-1 text-xs text-slate-600">
                        {lead.activities.map((activity, index) => (
                          <li key={index}>{fmt(activity.at)} - {activity.type}{activity.note ? `: ${activity.note}` : ''}{activity.admin ? ` (${activity.admin})` : ''}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </details>
            ))}
            {!loadError && leads.length === 0 && <p className="text-sm text-slate-500">No leads match these filters.</p>}
          </div>
        </section>
      </div>
    </main>
  );
}
