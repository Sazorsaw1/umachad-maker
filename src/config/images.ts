/**
 * Single switch for character, support-card, and race art.
 * Set `enabled` to false to hide every thumbnail (initials or a grade chip remain).
 * `publicPath` is the URL prefix. Point it at another directory if a
 * takedown asks for a different set. Delete the files in the same change.
 */
export const imageConfig = {
  enabled: true,
  publicPath: "/img",
} as const;
