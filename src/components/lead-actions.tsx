'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Props = {
  leadId: number;
  meetingStatus: string;
  status: string;
  calendlyUrl: string | null;
};

const btn = 'rounded-full border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-50';
const primary = 'rounded-full bg-navy px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50';

export function LeadActions({ leadId, meetingStatus, status, calendlyUrl }: Props) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [nextFollowUp, setNextFollowUp] = useState('');
  const [meetingAt, setMeetingAt] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function call(path: string, method: 'POST' | 'PATCH', body: unknown) {
    if (busy) return null;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/leads/${leadId}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string; calendlyUrl?: string } | null;
      if (!response.ok) {
        setMessage(payload?.error || 'Action failed.');
        return null;
      }
      router.refresh();
      return payload;
    } finally {
      setBusy(false);
    }
  }

  async function logFollowUp() {
    const result = await call('/follow-up', 'POST', {
      note: note || undefined,
      nextFollowUpAt: nextFollowUp ? new Date(nextFollowUp).toISOString() : null,
    });
    if (result) {
      setNote('');
      setNextFollowUp('');
    }
  }

  async function meeting(action: string) {
    if (action === 'accept' && !meetingAt) {
      setMessage('Pick the meeting date and time first.');
      return;
    }
    const result = await call('/meeting', 'POST', {
      action,
      meetingAt: meetingAt ? new Date(meetingAt).toISOString() : undefined,
    });
    if (result && action === 'offer') {
      const url = result.calendlyUrl || calendlyUrl;
      if (url) {
        await navigator.clipboard?.writeText(url).catch(() => undefined);
        setMessage('Booking link copied. Send it to the lead.');
      } else {
        setMessage('Offered. NEXT_PUBLIC_CALENDLY_URL is not set.');
      }
    }
  }

  return (
    <div className="space-y-3 rounded-xl bg-slate-50 p-3">
      <div className="grid gap-2 md:grid-cols-[1fr_auto_auto]">
        <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Follow-up note" className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
        <input type="datetime-local" value={nextFollowUp} onChange={(e) => setNextFollowUp(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
        <button type="button" disabled={busy} onClick={logFollowUp} className={primary}>Log follow-up</button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">Meeting: {meetingStatus}</span>
        {['None', 'Declined'].includes(meetingStatus) && <button type="button" disabled={busy} onClick={() => meeting('offer')} className={primary}>Offer booking link</button>}
        {['None', 'Offered'].includes(meetingStatus) && <button type="button" disabled={busy} onClick={() => meeting('mark-booked')} className={btn}>Mark booked</button>}
        {['Offered', 'Booked'].includes(meetingStatus) && (
          <>
            <input type="datetime-local" value={meetingAt} onChange={(e) => setMeetingAt(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
            <button type="button" disabled={busy} onClick={() => meeting('accept')} className={primary}>Accept</button>
          </>
        )}
        {['Offered', 'Booked', 'Accepted'].includes(meetingStatus) && <button type="button" disabled={busy} onClick={() => meeting('decline')} className={btn}>Decline</button>}
        {meetingStatus === 'Accepted' && <button type="button" disabled={busy} onClick={() => meeting('complete')} className={btn}>Mark completed</button>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">Status</span>
        {['New', 'Contacted', 'Qualified', 'Closed'].filter((s) => s !== status).map((s) => (
          <button key={s} type="button" disabled={busy} onClick={() => call('', 'PATCH', { status: s })} className={btn}>
            {s}
          </button>
        ))}
      </div>

      {message && <p className="text-xs text-slate-600">{message}</p>}
    </div>
  );
}
