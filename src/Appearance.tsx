import { ArrowCounterClockwiseIcon, GithubLogoIcon, MonitorIcon, MoonIcon, SunIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import { Ic } from "./icons";

const modes = [
  { id: "light", label: "Light", icon: SunIcon },
  { id: "system", label: "System", icon: MonitorIcon },
  { id: "dark", label: "Dark", icon: MoonIcon },
] as const;
type Mode = (typeof modes)[number]["id"];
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

export function Appearance({
  mode,
  change,
  reset,
}: {
  mode: Mode;
  change: (mode: Mode) => void;
  reset: () => void;
}) {
  return (
    <div data-keep-open className="fixed top-3 right-3 z-30 flex items-center gap-2 sm:top-5 sm:right-5 sm:gap-2.5">
      <div role="group" aria-label="Appearance" className="m-track flex gap-0.5 rounded-[13px] p-1">
        {modes.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => change(item.id)}
            title={item.label}
            aria-pressed={mode === item.id}
            aria-label={item.label}
            className={`relative flex h-8 w-9 items-center justify-center rounded-[9px] transition-colors ${mode === item.id ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"}`}
          >
            {mode === item.id && (
              <motion.span
                layoutId="appearance"
                className="m-thumb no-stitch absolute inset-0 rounded-[9px]"
                transition={{ type: "spring", stiffness: 440, damping: 34 }}
              />
            )}
            <Ic icon={item.icon} className="relative" size={16} />
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-label="Start over"
        title="Start over"
        onClick={reset}
        className="m-btn group flex size-9 items-center justify-center rounded-[11px]"
      >
        <Ic
          icon={ArrowCounterClockwiseIcon}
          size={16}
          className="transition-transform duration-300 group-hover:-rotate-45"
        />
      </button>
      <a
        href="https://github.com/evildeerxyz/rounds-attach"
        target="_blank"
        rel="noreferrer"
        aria-label="View the code on GitHub"
        title="View the code on GitHub"
        className="m-btn group flex size-9 items-center justify-center rounded-[11px]"
      >
        <Ic icon={GithubLogoIcon} size={17} className="transition-transform duration-300 group-hover:scale-110" />
      </a>
    </div>
  );
}
