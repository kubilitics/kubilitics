/**
 * Exact object totals for kinds whose dashboard count came back 0.
 *
 * The overview/summary counts come from the backend's informer cache, which
 * reports zeros while it is still warming up (minutes on a 1,300-pod cluster)
 * or when one kind is slow to sync. A tile reading "Pods 0 · No data" next to a
 * Pods page that says 1,344 is the worst kind of wrong, so any tile that would
 * show 0 asks the list endpoint for `limit=1`, which returns the exact `total`
 * without transferring the objects. Kinds with a real non-zero count cost
 * nothing extra.
 */
import { useQueries } from '@tanstack/react-query';
import { useBackendConfigStore, getEffectiveBackendBaseUrl } from '@/stores/backendConfigStore';
import { useActiveClusterId } from '@/hooks/useActiveClusterId';
import { listResources } from '@/services/backendApiClient';

export function useExactKindTotals(kinds: string[], needed: Record<string, boolean>): Record<string, number | undefined> {
  const stored = useBackendConfigStore((s) => s.backendBaseUrl);
  const baseUrl = getEffectiveBackendBaseUrl(stored);
  const isConfigured = useBackendConfigStore((s) => s.isBackendConfigured());
  const clusterId = useActiveClusterId();

  const results = useQueries({
    queries: kinds.map((kind) => ({
      queryKey: ['backend', 'kindTotal', baseUrl, clusterId, kind],
      queryFn: async () => {
        const res = await listResources(baseUrl, clusterId!, kind, { limit: 1 });
        const total = res.metadata?.total ?? res.items?.length ?? 0;
        return typeof total === 'number' ? total : 0;
      },
      enabled: Boolean(isConfigured && clusterId && needed[kind]),
      staleTime: 30_000,
      retry: 1,
    })),
  });

  const out: Record<string, number | undefined> = {};
  kinds.forEach((k, i) => {
    out[k] = results[i]?.data;
  });
  return out;
}
