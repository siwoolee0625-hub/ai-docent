/** Normal-app AI routes. These require a verified Supabase session. */
export const APP_AI_ROUTES = {
  identify: "/api/app/artworks/identify",
  similar: "/api/app/artworks/identify/similar",
  explain: "/api/app/artworks/identify/explain",
  chat: "/api/app/docent/chat",
} as const;

/**
 * Paths the frozen demo already calls.
 * Keep these stable. Do not point demo components at APP_AI_ROUTES.
 */
export const DEMO_AI_ROUTES = {
  identify: "/api/artworks/identify",
  similar: "/api/artworks/identify/similar",
  explain: "/api/artworks/identify/explain",
  chat: "/api/docent/chat",
} as const;
