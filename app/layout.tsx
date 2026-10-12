import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Noto_Serif_KR } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { DemoModeProvider } from "@/components/DemoModeProvider";
import { OfflineNotice } from "@/components/OfflineNotice";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import {
  PWA_APP_DESCRIPTION,
  PWA_APP_NAME,
  PWA_THEME_COLOR,
} from "@/lib/pwa-brand";
import { SavedArtworksProvider } from "@/lib/use-saved-artworks";
import { SavedExhibitionsProvider } from "@/lib/use-saved-exhibitions";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const defaultUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  applicationName: PWA_APP_NAME,
  title: {
    default: PWA_APP_NAME,
    template: `%s · ${PWA_APP_NAME}`,
  },
  description: PWA_APP_DESCRIPTION,
  appleWebApp: {
    capable: true,
    title: PWA_APP_NAME,
    statusBarStyle: "default",
  },
  icons: {
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: PWA_THEME_COLOR,
};

const pretendard = localFont({
  src: [
    {
      path: "./fonts/Pretendard-Regular.subset.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/Pretendard-Medium.subset.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/Pretendard-SemiBold.subset.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-sans",
  display: "swap",
  preload: false,
  adjustFontFallback: "Arial",
});

const serif = Noto_Serif_KR({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  adjustFontFallback: true,
  preload: true,
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className={`${pretendard.variable} ${serif.variable} font-sans antialiased`}
      >
        <ServiceWorkerRegister />
        <Suspense
          fallback={
            <DemoModeProvider>
              <SavedArtworksProvider>
                <SavedExhibitionsProvider>
                  <div className="app-frame">
                    <div className="app-shell">
                      <OfflineNotice />
                      {children}
                    </div>
                  </div>
                </SavedExhibitionsProvider>
              </SavedArtworksProvider>
            </DemoModeProvider>
          }
        >
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}