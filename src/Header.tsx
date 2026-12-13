import { ArrowCounterClockwiseIcon, GithubLogoIcon, XLogoIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { AppTile } from "./brand";
import { Ic } from "./icons";
import { ThemeSwitch, type Mode } from "./Appearance";

export type View = "demo" | "docs";
export const REPO = "https://github.com/evildeerxyz/rounds-attach";
export const SITE = "https://attach.seaworthystudio.design";
export const X_HANDLE = "hey_emmah";

const pages: { id: View; label: string }[] = [
  { id: "demo", label: "Demo" },
  { id: "docs", label: "Docs" },
];

/*
  The top, in the order you'd read it: what this is (the name and that it's open source), where you are (the demo or
  its docs), who made it and where the code lives, then the controls for the page itself (appearance, start over).
*/
export function Header({
  view,
  go,
  mode,
  change,
  reset,
}: {
  view: View;
  go: (view: View) => void;
  mode: Mode;
  change: (mode: Mode) => void;
  reset: () => void;
}) {
  return (
    <header
      data-keep-open
      className="fixed inset-x-0 top-0 z-30 bg-[linear-gradient(var(--paper)_58%,transparent)]"
    >
      <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-2 px-3 sm:gap-3 sm:px-5">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            go("demo");
          }}
          className="flex shrink-0 items-center gap-2.5"
          aria-label="Rounds Attach, back to the demo"
        >
          <AppTile size={28} />
          <span className="hidden text-[14px] font-semibold tracking-[-0.02em] text-[var(--fg)] sm:block">
            Rounds Attach
          </span>
          <span className="hidden rounded-[7px] bg-[var(--primary-30)] px-1.5 py-[3px] text-[11.5px] leading-none font-semibold text-[var(--primary-ink)] md:block">
            Open source
          </span>
        </a>

        <nav aria-label="Pages" className="m-track mx-auto flex gap-0.5 rounded-[12px] p-1 sm:mx-0 sm:ml-5">
          {pages.map((p) => (
            <a
              key={p.id}
              href={p.id === "docs" ? "#docs" : "#"}
              aria-current={view === p.id ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                go(p.id);
              }}
              className={`relative flex h-7 items-center rounded-[8px] px-3 text-[13px] font-medium transition-colors ${view === p.id ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"}`}
            >
              {view === p.id && (
                <motion.span
                  layoutId="page"
                  className="m-thumb absolute inset-0 rounded-[8px]"
                  transition={{ type: "spring", stiffness: 440, damping: 34 }}
                />
              )}
              <span className="relative">{p.label}</span>
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a
            href={`https://x.com/${X_HANDLE}`}
            target="_blank"
            rel="noreferrer"
            title={`@${X_HANDLE} on X`}
            aria-label={`@${X_HANDLE} on X`}
            className="m-part flex h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-medium text-[var(--fg-2)]"
          >
            <Ic icon={XLogoIcon} size={15} />
            <span className="hidden lg:inline">@{X_HANDLE}</span>
          </a>
          <a
            href={REPO}
            target="_blank"
            rel="noreferrer"
            title="The code on GitHub"
            aria-label="The code on GitHub"
            className="m-btn flex h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-semibold sm:px-3"
          >
            <Ic icon={GithubLogoIcon} size={16} />
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <span aria-hidden className="mx-1 hidden h-5 w-px bg-[var(--line-strong)] sm:block" />
          <ThemeSwitch mode={mode} change={change} />
          {view === "demo" && (
            <button
              type="button"
              aria-label="Start over"
              title="Start over"
              onClick={reset}
              className="m-btn group flex size-9 items-center justify-center rounded-[10px]"
            >
              <Ic
                icon={ArrowCounterClockwiseIcon}
                size={16}
                className="transition-transform duration-300 group-hover:-rotate-45"
              />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
