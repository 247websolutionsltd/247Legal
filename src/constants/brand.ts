/**
 * Single source of truth for the brand. Rename the app here and every screen follows.
 */
export const Brand = {
  name: "Docket",
  tagline: "Law, on call.",
  supportEmail: "help@docket.app",
  supportPhone: "+234 800 362 5388",
  currency: "₦",
  notice:
    "Docket connects you with independent, licensed lawyers. Docket is not a law firm and does not itself give legal advice.",
  /**
   * When true, a new account is pre-filled with sample lawyers' matters, documents and messages
   * so every screen can be explored. Set to false to start every user with an empty workspace.
   */
  seedDemoData: true,
} as const;
