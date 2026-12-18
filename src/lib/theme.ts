// Light and dark theme. The choice is saved in localStorage; with nothing
// saved (or something unexpected), the phone's own setting decides.
export type Theme = "light" | "dark";

export const THEME_KEY = "nd_theme";

export function resolveTheme(saved: string | null, prefersDark: boolean): Theme {
  if (saved === "light" || saved === "dark") return saved;
  return prefersDark ? "dark" : "light";
}

export function nextTheme(current: Theme): Theme {
  return current === "dark" ? "light" : "dark";
}

// Runs in <head> before the page paints, so there is no flash of the wrong
// theme. It repeats resolveTheme's rules because it cannot import anything.
// Storage can throw (private browsing): then the system setting decides.
export const THEME_SCRIPT = `(function(){var t;try{var s=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(s==="light"||s==="dark")t=s;}catch(e){}if(!t){try{t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}catch(e){t="light";}}document.documentElement.dataset.theme=t;})();`;
