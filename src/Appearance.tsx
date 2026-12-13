import { MonitorIcon, MoonIcon, SunIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import { Ic } from "./icons";

const modes = [
  { id: "light", label: "Light", icon: SunIcon },
  { id: "system", label: "System", icon: MonitorIcon },
  { id: "dark", label: "Dark", icon: MoonIcon },
] as const;
export type Mode = (typeof modes)[number]["id"];
const storageKey = "rounds-attach-appearance";

const darkQuery = "(prefers-color-scheme: dark)";
function subscribe(refresh: () => void) {
  const media = matchMedia(darkQuery);
  media.addEventListener("change", refresh);
  window.addEventListener("storage", refresh);
  return () => {
    media.removeEventListener("change", refresh);
    window.removeEventListener("storage", refresh);
  };
}

function readMode(): Mode {
  let mode = new URLSearchParams(location.search).get("theme");
  try {
    mode ??= localStorage.getItem(storageKey);
  } catch {
    /* Storage can be disabled. */
  }
  return mode === "dark" || mode === "light" ? mode : "system";
}

export function useAppearance() {
  const saved = useSyncExternalStore(subscribe, readMode, (): Mode => "system");
  const dark = useSyncExternalStore(
    subscribe,
    () => matchMedia(darkQuery).matches,
    () => false,
  );
  const [selection, setMode] = useState<Mode | null>(null);
  const mode = selection ?? saved;
  function change(next: Mode) {
    setMode(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      /* Retain the in-memory selection. */
    }
    const url = new URL(location.href);
    if (url.searchParams.has("theme")) {
      url.searchParams.set("theme", next);
      history.replaceState(history.state, "", url);
    }
  }
  const theme = mode === "system" ? (dark ? "dark" : "light") : mode;
  return { mode, theme, change };
}

/** Light, System or Dark: a track on a wide screen, one button that steps through them on a phone. */
export function ThemeSwitch({ mode, change }: { mode: Mode; change: (mode: Mode) => void }) {
  const at = modes.findIndex((m) => m.id === mode);
  const next = modes[(at + 1) % modes.length];
  const now = modes[at];
  return (
    <>
      <div role="group" aria-label="Appearance" className="m-track hidden gap-0.5 rounded-[12px] p-1 sm:flex">
        {modes.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => change(item.id)}
            title={item.label}
            aria-pressed={mode === item.id}
            aria-label={item.label}
            className={`relative flex h-7 w-8 items-center justify-center rounded-[8px] transition-colors ${mode === item.id ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"}`}
          >
            {mode === item.id && (
              <motion.span
                layoutId="appearance"
                className="m-thumb absolute inset-0 rounded-[8px]"
                transition={{ type: "spring", stiffness: 440, damping: 34 }}
              />
            )}
            <Ic icon={item.icon} className="relative" size={15} />
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => change(next.id)}
        aria-label={`Appearance: ${now.label}. Switch to ${next.label}`}
        title={`Switch to ${next.label}`}
        className="m-btn flex size-9 items-center justify-center rounded-[10px] sm:hidden"
      >
        <Ic icon={now.icon} size={16} />
      </button>
    </>
  );
}
