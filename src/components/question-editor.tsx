'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export type EditableOption = { id?: number; label: string; points: number; sortOrder: number; active: boolean };
export type EditableQuestion = {
  id?: number;
  key: string;
  text: string;
  type: 'single' | 'multi';
  weight: number;
  required: boolean;
  sortOrder: number;
  active: boolean;
  options: EditableOption[];
};

const input = 'rounded-lg border border-slate-300 px-2 py-1.5 text-sm';

export function QuestionEditor({ initial }: { initial: EditableQuestion }) {
  const router = useRouter();
  const [q, setQ] = useState<EditableQuestion>(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const isNew = q.id === undefined;

  function setOption(index: number, patch: Partial<EditableOption>) {
    setQ((current) => ({ ...current, options: current.options.map((o, i) => (i === index ? { ...o, ...patch } : o)) }));
  }

  async function save() {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const payload = {
        key: q.key,
        text: q.text,
        type: q.type,
        weight: q.weight,
        required: q.required,
        sortOrder: q.sortOrder,
        active: q.active,
        options: q.options.map((o, i) => ({ ...o, sortOrder: i })),
      };
      const response = await fetch(isNew ? '/api/admin/questions' : `/api/admin/questions/${q.id}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setMessage(body?.error || 'Save failed.');
        return;
      }
      setMessage('Saved.');
      router.refresh();
      if (isNew) setQ(initial);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`space-y-3 rounded-2xl border p-4 ${q.active ? 'border-slate-200' : 'border-slate-200 bg-slate-50 opacity-70'}`}>
      <div className="grid gap-2 md:grid-cols-[1fr_160px]">
        <input className={input} value={q.text} onChange={(e) => setQ({ ...q, text: e.target.value })} placeholder="Question text" />
        <input className={input} value={q.key} disabled={!isNew} onChange={(e) => setQ({ ...q, key: e.target.value })} placeholder="key_name" />
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
        <label>Weight <input type="number" min={0} max={10} className={`${input} w-16`} value={q.weight} onChange={(e) => setQ({ ...q, weight: Number(e.target.value) })} /></label>
        <label>Order <input type="number" className={`${input} w-16`} value={q.sortOrder} onChange={(e) => setQ({ ...q, sortOrder: Number(e.target.value) })} /></label>
        <label>Type{' '}
          <select className={input} value={q.type} onChange={(e) => setQ({ ...q, type: e.target.value as 'single' | 'multi' })}>
            <option value="single">Single choice</option>
            <option value="multi">Multi choice</option>
          </select>
        </label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={q.required} onChange={(e) => setQ({ ...q, required: e.target.checked })} /> Required</label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={q.active} onChange={(e) => setQ({ ...q, active: e.target.checked })} /> Active</label>
      </div>

      <div className="space-y-2">
        {q.options.map((option, index) => (
          <div key={option.id ?? `new-${index}`} className="flex items-center gap-2">
            <input className={`${input} flex-1`} value={option.label} onChange={(e) => setOption(index, { label: e.target.value })} placeholder="Option label" />
            <input type="number" min={0} max={100} className={`${input} w-20`} value={option.points} onChange={(e) => setOption(index, { points: Number(e.target.value) })} title="Points" />
            <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={option.active} onChange={(e) => setOption(index, { active: e.target.checked })} /> Active</label>
            <button type="button" className="text-xs text-red-600" onClick={() => setQ({ ...q, options: q.options.filter((_, i) => i !== index) })}>Remove</button>
          </div>
        ))}
        <button type="button" className="text-xs font-bold text-navy" onClick={() => setQ({ ...q, options: [...q.options, { label: '', points: 0, sortOrder: q.options.length, active: true }] })}>
          + Add option
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" disabled={busy} onClick={save} className="rounded-full bg-navy px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
          {isNew ? 'Add question' : 'Save changes'}
        </button>
        {message && <span className="text-xs text-slate-600">{message}</span>}
      </div>
    </div>
  );
}
