import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Android QA shell. The Next.js app stays on the server.
 * This build loads the deployed HTTPS site. It does not bundle a static export
 * and it does not point at localhost.
 *
 * @capacitor/local-notifications stays installed for the dormant web scheduler.
 * It is excluded from the native project so the APK does not merge notification,
 * boot, wake, or exact-alarm permissions.
 */
const config: CapacitorConfig = {
  appId: "app.aidocent",
  appName: "AI Docent",
  webDir: "native/www",
  includePlugins: ["@capacitor/app", "@capacitor/camera", "@capacitor/share"],
  plugins: {
    // The shell owns Android Back in MainActivity. The App plugin's default
    // handler only calls WebView.goBack(), which walks bottom-tab history and
    // does not exit from Home.
    App: {
      disableBackButtonHandler: true,
    },
    /*
      The site viewport is viewport-fit=cover. Tell SystemBars before the first
      layout so it does not also pad the status bar and then remove that pad.
      MainActivity applies the top inset once on the WebView.
    */
    SystemBars: {
      insetsHandling: "css",
      initialViewportFitValueHint: "cover",
    },
  },
  server: {
    url: "https://ai-docent-ten.vercel.app",
    cleartext: false,
    androidScheme: "https",
    iosScheme: "https",
    allowNavigation: ["ai-docent-ten.vercel.app"],
  },
};

export default config;
