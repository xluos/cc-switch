import { useQuery } from "@tanstack/react-query";
import { subscriptionApi } from "@/lib/api/subscription";
import type { AppId } from "@/lib/api/types";

const REFETCH_INTERVAL = 5 * 60 * 1000; // 5 minutes

export const subscriptionQuotaQueryKey = (appId: AppId, providerId?: string) =>
  ["subscription", "quota", appId, providerId ?? "global"] as const;

export function getSubscriptionQuotaQueryOptions(
  appId: AppId,
  providerId?: string,
) {
  return {
    queryKey: subscriptionQuotaQueryKey(appId, providerId),
    queryFn: () => subscriptionApi.getQuota(appId, providerId),
    refetchInterval: REFETCH_INTERVAL,
    refetchOnWindowFocus: true,
    staleTime: REFETCH_INTERVAL,
    retry: 1,
  };
}

export function useSubscriptionQuota(
  appId: AppId,
  enabled: boolean,
  providerId?: string,
) {
  return useQuery({
    ...getSubscriptionQuotaQueryOptions(appId, providerId),
    enabled: enabled && ["claude", "codex", "gemini"].includes(appId),
  });
}
