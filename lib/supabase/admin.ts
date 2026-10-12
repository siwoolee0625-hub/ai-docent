import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export class AdminClientError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminClientError";
  }
}

export function createAdminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) {
    throw new AdminClientError("service-role-public");
  }

  if (!url || !serviceRoleKey) {
    throw new AdminClientError("service-role-missing");
  }

  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
