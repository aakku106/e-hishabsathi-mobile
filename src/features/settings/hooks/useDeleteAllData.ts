import { useMutation } from "@tanstack/react-query";

import { applyLocalSession } from "@/features/auth/session";

import { deleteAllAccountData } from "../data/account.repository";

export async function deleteAllDataAndSignOut(): Promise<void> {
  await deleteAllAccountData();
  applyLocalSession(null);
}

export function useDeleteAllData() {
  return useMutation({
    mutationFn: deleteAllDataAndSignOut,
  });
}
