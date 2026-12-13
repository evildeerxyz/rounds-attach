import { CheckIcon, CopyIcon, DesktopIcon } from "@phosphor-icons/react";
import { useState, useSyncExternalStore } from "react";
import { Ic } from "./icons";

const compact = "(max-width: 899px), (max-width: 1099px) and (pointer: coarse)";
function observe(listener: () => void) {
  const media = matchMedia(compact);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

export function DesktopNotice({ theme }: { theme: "light" | "dark" }) {
  const [result, setResult] = useState<"ready" | "copied" | "manual">("ready");
  const [dismissed, dismiss] = useState(false);
  const small = useSyncExternalStore(
    observe,
    () => matchMedia(compact).matches,
    () => false,
  );
  if (!small || dismissed) return null;
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      setResult("copied");
    } catch {
      setResult("manual");
    }
  }
  return (
    <div className="rd rd-desktop-notice" data-theme={theme}>
      <section className="mx-auto flex w-full max-w-[360px] flex-col items-center px-6 text-center">
        <span className="m-btn mb-6 flex size-14 items-center justify-center rounded-[14px]">
          <Ic icon={DesktopIcon} size={28} className="text-[var(--primary-ink)]" />
        </span>
        <h1 className="text-[23px] font-semibold tracking-[-0.025em]">Open on desktop</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--muted)]">
          Switch to a desktop for the full experience, including file previews and drag-and-drop.
        </p>
        <button
          type="button"
          onClick={copy}
          className="m-primary mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] text-[14px] font-semibold"
        >
          <Ic icon={result === "copied" ? CheckIcon : CopyIcon} />
          {result === "copied" ? "Link copied" : "Copy link"}
        </button>
        {result === "manual" && (
          <input
            aria-label="Page link"
            className="m-field mt-2 w-full rounded-[10px] p-2 text-[13px]"
            readOnly
            value={location.href}
            onFocus={(e) => e.target.select()}
          />
        )}
        <button
          type="button"
          className="mt-2 h-11 px-4 text-[13px] font-medium text-[var(--muted)]"
          onClick={() => dismiss(true)}
        >
          Continue on this device
        </button>
      </section>
    </div>
  );
}
