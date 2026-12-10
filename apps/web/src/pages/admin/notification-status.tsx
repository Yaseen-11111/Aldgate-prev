import { useQuery } from '@tanstack/react-query';

type Delivery = { booking_id: number; status: string; attempts: number; last_error: string | null };
export function NotificationStatus() {
  const result = useQuery({ queryKey: ['notification-status'], queryFn: async () => {
    const response = await fetch('/api/admin/notifications');
    if (!response.ok) throw new Error('Unable to load notification status');
    return response.json() as Promise<Delivery[]>;
  }, staleTime: 60000 });
  return <section className="my-6 border p-5">
    <div className="flex items-center justify-between gap-4"><h2 className="text-xl font-serif">Booking email delivery</h2><button className="min-h-10 underline" onClick={() => void result.refetch()}>Refresh</button></div>
    <p className="mt-2 text-sm text-muted-foreground">Recent business notifications. Pending messages retry automatically; failed messages need the email configuration checked.</p>
    {result.isError ? <p role="alert">Notification status is unavailable. Check that database migrations are installed.</p> : result.isPending ? <p>Loading…</p> : <ul className="mt-3 space-y-2">{result.data.length ? result.data.map(item => <li key={item.booking_id} className="flex flex-wrap justify-between gap-2 text-sm"><span>Request #{item.booking_id}</span><span>{item.status} · {item.attempts} attempts</span>{item.last_error && <span className="w-full text-muted-foreground">{item.last_error}</span>}</li>) : <li>No notification jobs yet.</li>}</ul>}
  </section>;
}
