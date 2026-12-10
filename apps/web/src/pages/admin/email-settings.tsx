import { useEffect, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
type Settings = { sender: string; recipient: string; providerConfigured: boolean };
export function EmailSettings() {
  const client = useQueryClient();
  const query = useQuery<Settings>({ queryKey: ['email-settings'], queryFn: async () => { const response = await fetch('/api/admin/email-settings'); if (!response.ok) throw new Error('Unable to load email settings'); return response.json(); } });
  const [sender, setSender] = useState(''), [recipient, setRecipient] = useState(''), [message, setMessage] = useState(''), [saving, setSaving] = useState(false);
  useEffect(() => { if (query.data) { setSender(query.data.sender); setRecipient(query.data.recipient); } }, [query.data]);
  const save = async (event: FormEvent) => {
    event.preventDefault(); setSaving(true); setMessage('');
    try { const response = await fetch('/api/admin/email-settings', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sender, recipient }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Unable to save'); client.setQueryData(['email-settings'], result); setMessage('Email settings saved. Future booking alerts will use these addresses.'); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to save email settings'); } finally { setSaving(false); }
  };
  return <form onSubmit={save} className="mb-8 max-w-4xl space-y-4 border bg-white p-5 md:p-8"><h2 className="font-serif text-2xl">Booking email settings</h2>
    <p className="text-sm text-muted-foreground">Choose where booking alerts are sent. The sender address must belong to a domain verified in Resend. Receiving alerts does not require sharing your inbox password.</p>
    {query.isError ? <p role="alert">Unable to load settings. <button type="button" className="underline" onClick={() => void query.refetch()}>Try again</button></p> : <p className="text-sm">{query.isPending ? 'Checking configuration...' : query.data?.providerConfigured ? 'Email provider key is configured.' : 'The server email provider key still needs to be configured.'}</p>}
    <label className="block">Sender email<input required type="email" maxLength={254} value={sender} onChange={event => setSender(event.target.value)} className="mt-2 block w-full border p-3" placeholder="bookings@your-domain.co.uk" /></label>
    <label className="block">Send booking alerts to<input required type="email" maxLength={254} value={recipient} onChange={event => setRecipient(event.target.value)} className="mt-2 block w-full border p-3" placeholder="Your receiving inbox" /></label>
    <button disabled={saving || query.isPending || query.isError} className="min-h-12 bg-primary px-5 text-primary-foreground disabled:opacity-50">{saving ? 'Saving...' : 'Save email settings'}</button>
    <p role="status" className="text-sm">{message}</p>
  </form>;
}
