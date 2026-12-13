import {
  CheckIcon,
  CoinsIcon,
  FileXIcon,
  IdentificationCardIcon,
  ShieldCheckIcon,
  LinkSimpleIcon,
  TrashIcon,
  UploadSimpleIcon,
  XIcon,
  type Icon,
} from "@phosphor-icons/react";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { Ic } from "./icons";
import { ConnLogo } from "./brand";
import { PaperPage } from "./PaperPage";
import { BOUNCY, bare, SOFT, SPRING, ROT, PAGE_SHADOW, type Attachment } from "./files";
import { Face } from "./Face";
export function Pile({
  files,
  w,
  step,
  gap = 10,
  preview,
  onOpen,
  onToss,
  tossing,
  fresh = false,
  label,
}: {
  files: Attachment[];
  w: number;
  step: number;
  gap?: number;
  preview?: string | null;
  onOpen?: (key: string) => void;
  onToss?: (key: string) => void;
  tossing?: string[];
  fresh?: boolean;
  label?: ReactNode;
}) {
  const [fan, setFan] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  // a drag that ends over its page isn't a click
  const dragged = useRef(false);
  const h = Math.round(w * 1.294);
  const n = files.length;
  const spacing = Math.min(fan ? w + gap : step, (456 - w) / Math.max(1, n - 1));
  const width = n ? w + (n - 1) * spacing : 0;
  return (
    <div className="flex items-end gap-3">
      <motion.div
        className="relative shrink-0"
        style={{ height: h }}
        initial={false}
        animate={{ width }}
        transition={BOUNCY}
        onPointerEnter={() => setFan(true)}
        onPointerLeave={() => {
          setFan(false);
          setHover(null);
        }}
      >
        {files.map((f, i) => {
          const lifted = fan && hover === f.key;
          const tossed = tossing?.includes(f.key);
          const r = ROT[i % ROT.length];
          return (
            <motion.div
              key={f.key}
              className="absolute left-0 top-0"
              style={{ zIndex: lifted ? 40 : i }}
              initial={false}
              animate={{ x: i * spacing, y: lifted ? -8 : 0 }}
              transition={BOUNCY}
              onPointerEnter={() => setHover(f.key)}
            >
              {/* the name, over the page it belongs to */}
              <AnimatePresence>
                {lifted && !tossed && preview !== f.key && (
                  <motion.span
                    initial={{ opacity: 0, y: 4, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 2 }}
                    transition={SOFT}
                    className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 flex -translate-x-1/2 flex-col items-center whitespace-nowrap rounded-[8px] bg-[#18181b] px-2.5 py-1.5 text-center text-[12px] text-white shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_6px_16px_-6px_rgb(0_0_0/0.5)]"
                  >
                    <span className="max-w-[220px] truncate font-semibold">{bare(f.name)}</span>
                    <span className="tnum text-white/60">
                      {f.progress < 100
                        ? `Uploading · ${Math.round(f.progress)}%`
                        : [
                            f.size ?? f.meta,
                            f.source?.name ?? (f.kind === "record" ? "Record" : "This computer"),
                          ].join(" · ")}
                    </span>
                  </motion.span>
                )}
              </AnimatePresence>
              {preview === f.key ? (
                <span className="block" style={{ width: w, height: h }} />
              ) : (
                <motion.div
                  layoutId={`page-${f.key}`}
                  initial={fresh ? { y: -170, rotate: r * 6, opacity: 0, scale: 1.08 } : false}
                  animate={
                    tossed
                      ? {
                          y: -90,
                          x: (i % 2 ? 1 : -1) * 70,
                          rotate: (i % 2 ? 1 : -1) * 38,
                          opacity: 0,
                          scale: 0.8,
                        }
                      : { y: 0, x: 0, rotate: fan ? 0 : r, opacity: 1, scale: lifted ? 1.06 : 1 }
                  }
                  transition={
                    tossed
                      ? { duration: 0.38, ease: [0.4, 0, 1, 1] }
                      : { ...BOUNCY, delay: fresh ? Math.min(0.24, i * 0.05) : 0 }
                  }
                  onAnimationComplete={() => tossed && onToss?.(f.key)}
                  drag={!!onToss && !tossed}
                  dragSnapToOrigin
                  dragElastic={0.6}
                  onDragStart={() => {
                    dragged.current = true;
                  }}
                  onDragEnd={(_, info) => {
                    if (info.offset.y < -50 || Math.abs(info.offset.x) > 150) onToss?.(`toss:${f.key}`);
                    window.setTimeout(() => (dragged.current = false), 0);
                  }}
                  role={onOpen ? "button" : undefined}
                  tabIndex={onOpen ? 0 : undefined}
                  aria-label={onOpen ? `Preview ${f.name}` : undefined}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onOpen?.(f.key);
                    }
                    if (e.key === "Delete" || e.key === "Backspace") {
                      e.preventDefault();
                      onToss?.(`toss:${f.key}`);
                    }
                  }}
                  onTap={() => !dragged.current && !tossed && onOpen?.(f.key)}
                  whileDrag={{ scale: 1.1, rotate: 0, zIndex: 60 }}
                  className={`relative rounded-[4px] ${onOpen ? "cursor-grab active:cursor-grabbing" : ""} ${PAGE_SHADOW}`}
                >
                  <PaperPage p={f} w={w} print={f.progress} tag={w >= 56} />
                  {f.source && (
                    <span className="absolute -right-1.5 -top-1.5 rounded-[5px] ring-2 ring-[var(--paper)]">
                      <ConnLogo c={f.source} size={Math.max(14, Math.round(w / 4))} radius={4} pad={1} />
                    </span>
                  )}
                  {/* throw it away */}
                  {onToss && lifted && f.progress >= 100 && (
                    <button
                      type="button"
                      onPointerDownCapture={(e) => e.stopPropagation()}
                      onClick={() => onToss(`toss:${f.key}`)}
                      aria-label={`Remove ${f.name}`}
                      className="absolute -left-2 -top-2 flex size-5 items-center justify-center rounded-full bg-[#18181b] text-white ring-2 ring-[var(--paper)]"
                    >
                      <Ic icon={XIcon} size={10} />
                    </button>
                  )}
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </motion.div>
      {label}
    </div>
  );
}

/** each record's queue, by the icon the queue has on its page */
const KIND_ICON: Record<string, Icon> = {
  Denial: FileXIcon,
  "Prior auth": ShieldCheckIcon,
  Underpayment: CoinsIcon,
  Eligibility: IdentificationCardIcon,
};

/*
  A record isn't a file you send, it's a link into Rounds, so it's drawn as a live card in the app's own colours (dark
  in dark mode), never as a white page: the record's queue as a tile with the patient's face stamped on its corner, the
  patient and the record's number, what it is, and a chain that clicks shut when it's linked. Records sit in their own
  row under the pages and fly up to the thread with them.
*/
export function LinkCard({
  r,
  onRemove,
  fresh = false,
}: {
  r: Attachment;
  onRemove?: () => void;
  fresh?: boolean;
}) {
  const [kind, ...rest] = r.meta.split(" · ");
  return (
    <motion.div
      layoutId={`link-${r.key}`}
      initial={fresh ? { opacity: 0, x: -18, scale: 0.94 } : false}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={BOUNCY}
      className="group relative flex h-[54px] w-full max-w-[316px] shrink-0 items-center gap-3 rounded-[12px] bg-[var(--paper)] pl-2.5 pr-3 shadow-[0_0_0_1px_var(--line-strong),0_1px_2px_rgb(0_0_0/0.05)]"
    >
      <span className="relative shrink-0">
        <span className="flex size-9 items-center justify-center rounded-[10px] bg-[var(--primary-30)] text-[var(--primary-ink)]">
          <Ic icon={KIND_ICON[kind] ?? LinkSimpleIcon} size={17} />
        </span>
        <span className="absolute -bottom-1 -right-1.5 rounded-[6px] ring-2 ring-[var(--paper)]">
          <Face name={r.who ?? ""} size={18} />
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="truncate text-[13px] font-semibold text-[var(--fg)]">{r.who}</span>
          <span className="tnum ml-auto shrink-0 text-[12px] text-[var(--muted)]">{r.name}</span>
        </span>
        <span className="block truncate text-[12px] text-[var(--muted)]">
          <span className="font-medium text-[var(--fg-2)]">{kind}</span>
          {rest.length ? ` · ${rest.join(" · ")}` : ""}
        </span>
      </span>
      {/* the chain: it swings shut as the record links */}
      <motion.span
        initial={fresh ? { rotate: -70, scale: 0.4, opacity: 0 } : false}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ ...BOUNCY, delay: fresh ? 0.18 : 0 }}
        className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-[0_0_0_2px_var(--paper)]"
      >
        <Ic icon={LinkSimpleIcon} size={12} />
      </motion.span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Unlink ${r.name}`}
          className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-[#18181b] text-white opacity-0 ring-2 ring-[var(--paper)] transition-opacity group-hover:opacity-100"
        >
          <Ic icon={XIcon} size={10} />
        </button>
      )}
    </motion.div>
  );
}

/* ---------- reading a page big ---------- */

const PHONE = "(max-width: 639px)";
function phone(listener: () => void) {
  const m = matchMedia(PHONE);
  m.addEventListener("change", listener);
  return () => m.removeEventListener("change", listener);
}

export function Reader({
  f,
  onClose,
  onRemove,
}: {
  f: Attachment;
  onClose: () => void;
  onRemove: () => void;
}) {
  const small = useSyncExternalStore(phone, () => matchMedia(PHONE).matches, () => false);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={f.name}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 overflow-y-auto p-5 sm:flex-row sm:gap-9 sm:p-8"
    >
      <motion.button
        type="button"
        aria-label="Close"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={SOFT}
        className="absolute inset-0 bg-[color-mix(in_srgb,var(--paper)_72%,transparent)] backdrop-blur-[8px]"
      />
      <motion.div
        layoutId={`page-${f.key}`}
        initial={false}
        animate={{ rotate: 0 }}
        transition={BOUNCY}
        className={`relative rounded-[6px] ${PAGE_SHADOW}`}
      >
        <PaperPage p={f} w={small ? 236 : 300} />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ ...SPRING, delay: 0.12 }}
        className="relative w-[236px] break-words sm:w-[220px]"
      >
        <div className="text-[15px] font-semibold leading-[20px] text-[var(--fg)]">{bare(f.name)}</div>
        <div className="mt-1 text-[13px] text-[var(--muted)]">{f.meta}</div>
        <div className="mt-4 flex flex-col gap-2 text-[12.5px]">
          <div className="flex items-center gap-2 text-[var(--fg-2)]">
            {f.source ? (
              <ConnLogo c={f.source} size={18} radius={5} pad={2} />
            ) : (
              <span className="flex size-[18px] items-center justify-center rounded-[5px] bg-[var(--well-2)] text-[var(--icon)]">
                <Ic icon={f.kind === "record" ? LinkSimpleIcon : UploadSimpleIcon} size={11} />
              </span>
            )}
            {f.source
              ? `From ${f.source.name}`
              : f.kind === "record"
                ? "A record in Rounds"
                : "From this computer"}
          </div>
          {f.size && <div className="tnum text-[var(--muted)]">{f.size}</div>}
        </div>
        <div className="mt-5 flex gap-2">
          <button
            autoFocus
            type="button"
            onClick={onClose}
            className="m-btn flex h-8 items-center gap-1.5 rounded-[10px] pl-2.5 pr-3 text-[13px] font-semibold"
          >
            <Ic icon={CheckIcon} size={14} />
            Done
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="m-part flex h-8 items-center gap-1.5 rounded-[10px] pl-2.5 pr-3 text-[13px] font-semibold text-[var(--c-red-ink)]"
          >
            <Ic icon={TrashIcon} size={14} />
            Remove
          </button>
        </div>
      </motion.div>
    </div>
  );
}

/* ---------- what was sent: its pages as a stack, its records as cards ---------- */

export function SentFiles({ files }: { files: Attachment[] }) {
  const pages = files.filter((f) => f.kind !== "record");
  const links = files.filter((f) => f.kind === "record");
  return (
    <>
      {!!pages.length && (
        <div className="mt-3">
          <Pile
            files={pages}
            w={46}
            step={13}
            gap={8}
            label={
              <span className="tnum pb-1 text-[12px] text-[var(--muted)]">
                {pages.length === 1 ? "1 file" : `${pages.length} files`}
              </span>
            }
          />
        </div>
      )}
      {!!links.length && (
        <div className="mt-3 flex flex-wrap gap-2">
          {links.map((f) => (
            <LinkCard key={f.key} r={f} />
          ))}
        </div>
      )}
    </>
  );
}
