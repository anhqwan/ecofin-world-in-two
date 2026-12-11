export type Lang = "vi" | "en";

// EcoFin currently ships a Vietnamese-only interface; no language switching or preference cookie.
export async function getLangPreference(): Promise<Lang> {
  return "vi";
}
