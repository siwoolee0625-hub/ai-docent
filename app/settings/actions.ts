"use server";

import {
  AccountDeletionError,
  deleteCurrentAccount,
} from "@/lib/account-deletion.server";
import { isDemoModeServer } from "@/lib/demo-mode.server";

export async function deleteAccount(): Promise<{ ok: true } | { ok: false }> {
  try {
    if (await isDemoModeServer()) {
      return { ok: false };
    }
    await deleteCurrentAccount();
    return { ok: true };
  } catch (error) {
    if (!(error instanceof AccountDeletionError)) {
      console.error(
        "[account] delete failed",
        `stage=unknown`,
        `name=${error instanceof Error ? error.name : typeof error}`,
      );
    }
    return { ok: false };
  }
}
