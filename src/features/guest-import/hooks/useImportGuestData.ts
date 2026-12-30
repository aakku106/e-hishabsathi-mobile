import { useMutation, useQueryClient } from "@tanstack/react-query";

import { logger } from "@/shared/utils/logger";

import {
  importGuestDataToAccount,
  markGuestImportPrompted,
} from "../data/guestImport.repository";

export function useImportGuestData(accountId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await importGuestDataToAccount(accountId);
      try {
        await markGuestImportPrompted(accountId);
      } catch (error) {
        // The import already committed; the prompt check self-heals when guest
        // data is gone, so a metadata write failure must not look like a
        // failed import.
        logger.warn("Could not mark guest import prompted", error);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries();
    },
  });
}
