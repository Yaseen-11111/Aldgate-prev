import { useMutation } from '@tanstack/react-query';
import type { QuoteRequest, updateQuoteRequest } from '@workspace/api-client-react';
export function useSafeUpdateRequest() {
  return useMutation({ mutationFn: async ({ id, data }: { id: number; data: Parameters<typeof updateQuoteRequest>[1] & { expectedAdminNotes?: string } }) => {
    const response = await fetch(`/api/quote-requests/${id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
    if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.error || 'Could not save consultation'); }
    return response.json() as Promise<QuoteRequest>;
  } });
}

