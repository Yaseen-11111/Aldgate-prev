import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
export function SettingsHistory() {
  const client = useQueryClient();
  const history = useQuery({ queryKey: ['settings-history'], queryFn: async () => {
    const response = await fetch('/api/admin/site-settings/history');
    if (!response.ok) throw new Error('History unavailable');
    return response.json() as Promise<Array<{ id: number; settings: Record<string, string>; createdAt: string }>>;
  } });
  const restore = async (settings: Record<string, string>) => {
    const response = await fetch('/api/admin/site-settings', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(settings) });
    if (!response.ok) throw new Error('Could not restore website settings');
    await client.invalidateQueries({ queryKey: ['site-settings'] });
    await history.refetch();
  };
  return <details className="mb-8 border p-4"><summary className="cursor-pointer font-medium">Website text revision history</summary>
    <p className="my-3 text-sm text-muted-foreground">Restore a previous set of website settings. Your current settings are recorded before restoration.</p>
    <button type="button" className="min-h-10 underline" onClick={() => void history.refetch()}>Refresh history</button>
    {history.isError ? <p role="alert">History is unavailable. Check database migrations.</p> : <ul>{history.data?.map(item => <li className="flex items-center justify-between gap-4 border-t py-3" key={item.id}><span>{item.createdAt} UTC</span><ConfirmDialog title="Restore website settings?" description="This replaces website text and settings with the selected revision. Saved revisions remain available." confirmLabel="Restore" onConfirm={() => restore(item.settings)}>{open => <button type="button" className="min-h-10 border px-4" onClick={open}>Restore revision {item.id}</button>}</ConfirmDialog></li>)}</ul>}
  </details>;
}
export function NotesHistory({ id }: { id: number }) {
  const history = useQuery({ queryKey: ['notes-history', id], queryFn: async () => {
    const response = await fetch(`/api/admin/consultations/${id}/notes-history`);
    if (!response.ok) throw new Error('History unavailable');
    return response.json() as Promise<Array<{ id: number; notes: string; created_at: string }>>;
  } });
  return <details className="mt-5 border p-3"><summary className="cursor-pointer font-medium">Previous note versions</summary><button type="button" className="min-h-10 underline" onClick={() => void history.refetch()}>Refresh history</button>{history.isError ? <p>History is unavailable.</p> : history.data?.map(item => <div key={item.id} className="border-t py-3"><p className="text-xs text-muted-foreground">{item.created_at} UTC</p><p className="whitespace-pre-wrap text-sm">{item.notes || '(Empty notes)'}</p></div>)}</details>;
}
