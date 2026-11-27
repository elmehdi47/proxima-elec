"use client";

import { useState } from "react";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";

/**
 * App-wide providers:
 * - ThemeProvider (next-themes): dark/light mode via the `dark` class on
 *   <html>. **Light mode is the principle look** — the default for every
 *   first-time visitor; the visitor's choice is remembered in localStorage
 *   and applied before first paint (no flash).
 * - QueryClientProvider: TanStack Query for catalog/admin data.
 * - Toaster: mounted inside the theme tree so notifications follow the
 *   active theme automatically.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
      <Toaster position="bottom-center" richColors closeButton />
    </ThemeProvider>
  );
}
