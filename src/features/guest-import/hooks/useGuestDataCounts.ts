import { useQuery } from "@tanstack/react-query";

import { fetchGuestDataCounts } from "../data/guestImport.repository";

export const guestDataCountsQueryKey = ["guest-import", "counts"] as const;

export function useGuestDataCounts(enabled = true) {
  return useQuery({
    queryKey: guestDataCountsQueryKey,
    queryFn: fetchGuestDataCounts,
    enabled,
  });
}
