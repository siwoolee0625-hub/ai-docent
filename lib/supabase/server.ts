import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Per-request only. Do not store this client in a module-level global
 * (Fluid compute / concurrent requests). React cache() is request-scoped.
 */
export const createClient = cache(async function createClient() {
  const cookieStore = await cookies();

  const client = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have proxy refreshing
            // user sessions.
          }
        },
      },
    },
  );

  const innerGetUser = client.auth.getUser.bind(client.auth);
  let inRequestUser: ReturnType<typeof innerGetUser> | null = null;
  client.auth.getUser = ((...args: Parameters<typeof innerGetUser>) => {
    if (args.length > 0) {
      return innerGetUser(...args);
    }
    if (!inRequestUser) {
      inRequestUser = innerGetUser();
    }
    return inRequestUser;
  }) as typeof client.auth.getUser;

  return client;
});

/** Request-scoped. Shares the memoized `getUser()` on `createClient()`. */
export const getRequestUser = cache(async function getRequestUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
});
