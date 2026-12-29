import { useMutation } from "@tanstack/react-query";

import { logoutSession } from "@/features/auth/session";

import { deleteAllAccountData } from "../data/account.repository";

export async function deleteAllDataAndSignOut(): Promise<void> {
  await deleteAllAccountData();
  await logoutSession();
}

export function useDeleteAllData() {
  return useMutation({
    mutationFn: deleteAllDataAndSignOut,
  });
}
