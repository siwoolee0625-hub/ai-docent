import { cookies } from "next/headers";
import {
  DEMO_COOKIE_NAME,
  DEMO_COOKIE_OPTIONS,
  DEMO_COOKIE_VALUE,
} from "@/lib/demo-mode";
import { cache } from "react";

export const isDemoModeServer = cache(async function isDemoModeServer(): Promise<boolean> {
  const store = await cookies();
  return store.get(DEMO_COOKIE_NAME)?.value === DEMO_COOKIE_VALUE;
});

export async function clearDemoModeCookie() {
  const store = await cookies();
  store.delete({
    name: DEMO_COOKIE_NAME,
    ...DEMO_COOKIE_OPTIONS,
  });
}
