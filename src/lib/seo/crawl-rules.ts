/** Paths that must not be indexed (panel, auth, APIs). */
export const SEO_DISALLOW_PATHS = [
  "/panel",
  "/panel/",
  "/sign-in",
  "/api/",
] as const;

/** Crawlers allowed explicit access alongside the default `*` rule. */
export const SEO_AI_USER_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Google-Extended",
] as const;