import { SettingsView } from "@/components/SettingsView";
import { PageHeader } from "@/components/PageHeader";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "설정",
};

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsFallback />}>
      <SettingsFromSession />
    </Suspense>
  );
}

async function SettingsFromSession() {
  await io();

  if (await isDemoModeServer()) {
    redirect("/home");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  return <SettingsView email={user.email ?? ""} />;
}

function SettingsFallback() {
  return (
    <div className="page-screen">
      <PageHeader sans title="설정" />
      <div className="mt-8 space-y-6" aria-hidden>
        <div className="h-5 w-16 animate-pulse bg-stone-200/40" />
        <div className="h-11 animate-pulse bg-stone-200/30" />
        <div className="h-11 animate-pulse bg-stone-200/25" />
        <div className="mt-4 h-5 w-20 animate-pulse bg-stone-200/35" />
        <div className="h-11 animate-pulse bg-stone-200/25" />
      </div>
    </div>
  );
}
