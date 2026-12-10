export const THEME_KEY = "umachad.theme";

export type ThemeMode = "light" | "dark";

/** Stored choice wins. Otherwise follow the operating system. */
export function resolveTheme(stored: string | null, prefersDark: boolean): ThemeMode {
  if (stored === "light" || stored === "dark") return stored;
  return prefersDark ? "dark" : "light";
}

/** Blocking boot script. Kept in sync with resolveTheme so the first paint matches. */
export const themeBootScript = `(function(){try{var k=${JSON.stringify(THEME_KEY)};var s=localStorage.getItem(k);var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;
