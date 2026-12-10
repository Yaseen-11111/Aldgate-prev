import { useQuery } from '@tanstack/react-query';
import { getListQuoteRequestsQueryKey, type QuoteRequest } from '@workspace/api-client-react';

export function useAdminQuoteRequests(options: { page?: number; search?: string; from?: string; to?: string } = {}) {
  return useQuery({
    queryKey: [...getListQuoteRequestsQueryKey(), options],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (options.page !== undefined) { params.set('page', String(options.page)); params.set('limit', '50'); }
      if (options.search) params.set('search', options.search);
      if (options.from) params.set('from', options.from);
      if (options.to) params.set('to', options.to);
      const response = await fetch(`/api/quote-requests?${params}`);
      if (!response.ok) throw new Error('Unable to load consultations');
      return response.json() as Promise<QuoteRequest[]>;
    }, staleTime: 60000, gcTime: 5 * 60000, refetchOnWindowFocus: true, retry: 1,
  });
}
