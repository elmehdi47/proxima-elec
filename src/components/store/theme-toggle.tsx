"use client";

import { useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useLocale } from "@/components/store/settings-provider";

const emptySubscribe = () => () => {};

/** SSR renders false, the client renders true — no setState-in-effect. */
function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

/**
 * Dark / light mode toggle. Renders a neutral placeholder until mounted
 * (the theme lives in localStorage — reading it during SSR would cause a
 * hydration mismatch). Tiny delay on the icon swap avoids a flash of the
 * wrong icon right after clicking.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useLocale();
  const [swap, setSwap] = useState(false);

  const mounted = useMounted();

  const isDark = resolvedTheme === "dark";

  const handleToggle = () => {
    setSwap(true);
    setTheme(isDark ? "light" : "dark");
    window.setTimeout(() => setSwap(false), 220);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={t("toggleTheme")}
      title={t("toggleTheme")}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-secondary text-muted-foreground transition-colors hover:border-brand/50 hover:text-brand-light"
    >
      {mounted && !swap ? (
        isDark ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        )
      ) : (
        <span className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
