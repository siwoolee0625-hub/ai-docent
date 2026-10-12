"use server";

import { redirect } from "next/navigation";
import { DEMO_LOGIN_PATH } from "@/lib/demo-mode";
import { clearDemoModeCookie } from "@/lib/demo-mode.server";

export async function exitDemoModeAction() {
  await clearDemoModeCookie();
  redirect(DEMO_LOGIN_PATH);
}
