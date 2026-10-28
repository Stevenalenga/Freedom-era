'use client';

import { FormEvent, useState } from 'react';

export function SettingsForm({ hot, warm }: { hot: number; warm: number }) {
  const [hotThreshold, setHot] = useState(hot);
  const [warmThreshold, setWarm] = useState(warm);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hotThreshold, warmThreshold }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setMessage(response.ok ? 'Saved. Applies to new leads.' : body?.error || 'Save failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className="block text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
        Hot threshold (score at or above)
        <input type="number" min={1} max={100} value={hotThreshold} onChange={(e) => setHot(Number(e.target.value))} className="mt-1 block w-32 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
      </label>
      <label className="block text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
        Warm threshold (score at or above)
        <input type="number" min={0} max={99} value={warmThreshold} onChange={(e) => setWarm(Number(e.target.value))} className="mt-1 block w-32 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
      </label>
      <button type="submit" disabled={busy} className="rounded-full bg-navy px-4 py-2 text-xs font-bold text-white disabled:opacity-50">Save</button>
      {message && <p className="text-xs text-slate-600">{message}</p>}
    </form>
  );
}
