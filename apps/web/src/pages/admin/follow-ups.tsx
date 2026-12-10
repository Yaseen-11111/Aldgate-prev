import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
type FollowUp = { consultation_id: number; name?: string; due_date: string; assigned_to: string };
async function read(url: string) { const response = await fetch(url); if (!response.ok) throw new Error('Follow-ups unavailable'); return response.json(); }
export function FollowUpEditor({ id }: { id: number }) {
  const client = useQueryClient();
  const query = useQuery<FollowUp | null>({ queryKey: ['follow-up', id], queryFn: () => read(`/api/admin/consultations/${id}/follow-up`) });
  const [date, setDate] = useState(''), [owner, setOwner] = useState(''), [message, setMessage] = useState(''), [saving, setSaving] = useState(false);
  useEffect(() => { setDate(query.data?.due_date || ''); setOwner(query.data?.assigned_to || ''); }, [query.data]);
  const save = async () => {
    setSaving(true); setMessage('');
    try {
      const response = await fetch(`/api/admin/consultations/${id}/follow-up`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ due_date: date, assigned_to: owner }) });
      if (!response.ok) throw new Error('Could not save follow-up');
      client.setQueryData(['follow-up', id], await response.json());
      await client.invalidateQueries({ queryKey: ['follow-ups'] }); setMessage('Follow-up saved');
    } catch { setMessage('Could not save follow-up. Please try again.'); } finally { setSaving(false); }
  };
  return <section className="mt-6 border-t pt-4"><h3 className="text-xl font-serif">Next follow-up</h3><p className="mt-1 text-sm text-muted-foreground">Leave the date empty to clear the follow-up.</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><label>Due date<input type="date" className="block w-full border p-2" value={date} onChange={event => setDate(event.target.value)} /></label><label>Assigned to<input className="block w-full border p-2" maxLength={120} value={owner} onChange={event => setOwner(event.target.value)} /></label></div><button type="button" className="mt-3 min-h-10 border px-4" disabled={saving || query.isPending || query.isError} onClick={() => void save()}>{saving ? 'Saving...' : 'Save follow-up'}</button><p role="status" className="mt-2 text-sm">{query.isError ? 'Follow-ups unavailable. Check database migrations.' : message}</p></section>;
}
export function FollowUps() {
  const query = useQuery<FollowUp[]>({ queryKey: ['follow-ups'], queryFn: () => read('/api/admin/follow-ups'), staleTime: 60000 });
  const today = new Date().toLocaleDateString('en-CA');
  return <section className="border p-5"><h2 className="font-serif text-xl">Upcoming follow-ups</h2><button className="min-h-10 underline" onClick={() => void query.refetch()}>Refresh follow-ups</button>{query.isError ? <p>Follow-ups unavailable.</p> : <ul className="space-y-3">{query.data?.length ? query.data.map(item => <li key={item.consultation_id} className="border-t pt-3"><p>{item.name} · #{item.consultation_id}</p><p className="text-sm">{item.due_date} · {item.assigned_to || 'Unassigned'}{item.due_date < today ? ' · Overdue' : ''}</p></li>) : <li>No follow-ups scheduled.</li>}</ul>}</section>;
}
