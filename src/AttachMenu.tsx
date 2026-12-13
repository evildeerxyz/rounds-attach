import {
  ArrowLeftIcon,
  CaretRightIcon,
  CloudArrowUpIcon,
  FolderOpenIcon,
  LinkSimpleIcon,
  MagnifyingGlassIcon,
  UploadSimpleIcon,
} from "@phosphor-icons/react";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";

import { SYSTEMS, type Conn } from "./sources";
import { Ic } from "./icons";
import { ConnLogo } from "./brand";
import { PaperPage } from "./PaperPage";
import { BOUNCY, bare, RECORDS, SOFT, SPRING, ROT, PAGE_SHADOW, type ClaimFiles, type Pick } from "./files";
import { Face } from "./Face";
type View = { id: "home" } | { id: "claim" } | { id: "link" } | { id: "system"; conn: Conn };

function MenuHead({
  onBack,
  tile,
  title,
  note,
}: {
  onBack: () => void;
  tile: ReactNode;
  title: string;
  note: string;
}) {
  return (
    <div className="flex items-center gap-2.5 px-1.5 pb-2 pt-1.5">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back"
        className="m-part flex size-8 shrink-0 items-center justify-center rounded-[8px] text-[var(--fg-2)]"
      >
        <Ic icon={ArrowLeftIcon} size={15} />
      </button>
      {tile}
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-semibold text-[var(--fg)]">{title}</span>
        <span className="block truncate text-[12px] text-[var(--muted)]">{note}</span>
      </span>
    </div>
  );
}

/** a system's files as pages: click to pick, then attach */
function Shelf({
  items,
  source,
  empty,
  onAttach,
}: {
  items: Pick[];
  source?: Conn;
  empty: string;
  onAttach: (picked: Pick[]) => void;
}) {
  const [on, setOn] = useState<string[]>([]);
  const toggle = (id: string) => setOn((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  if (!items.length)
    return <p className="px-4 pb-6 pt-4 text-center text-[13px] text-[var(--muted)]">{empty}</p>;
  return (
    <>
      <div className="grid grid-cols-4 gap-1 px-1">
        {items.map((f, i) => {
          const picked = on.includes(f.id);
          return (
            <motion.button
              key={f.id}
              type="button"
              onClick={() => toggle(f.id)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING, delay: i * 0.04 }}
              className="group flex min-w-0 flex-col items-center rounded-[10px] px-1 pb-2 pt-3 hover:bg-[var(--hover)]"
              aria-pressed={picked}
            >
              <motion.span
                animate={{ y: picked ? -4 : 0, rotate: picked ? 0 : ROT[i % ROT.length] / 2 }}
                transition={BOUNCY}
                className={`relative rounded-[4px] ${PAGE_SHADOW}`}
              >
                <PaperPage p={f} w={64} />
                <span
                  className={`pointer-events-none absolute -inset-[3px] rounded-[6px] transition-shadow ${picked ? "shadow-[0_0_0_2px_var(--primary)]" : ""}`}
                />
                {source && (
                  <span className="absolute -right-1.5 -top-1.5 rounded-[5px] ring-2 ring-[var(--paper)]">
                    <ConnLogo c={source} size={16} radius={4} pad={1} />
                  </span>
                )}
                <AnimatePresence>
                  {picked && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={BOUNCY}
                      className="absolute -bottom-2 -right-2 flex size-5 items-center justify-center rounded-full bg-[var(--primary)] text-white ring-2 ring-[var(--paper)]"
                    >
                      <span className="tnum text-[11px] font-bold">{on.indexOf(f.id) + 1}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>
              <span className="mt-2.5 line-clamp-2 w-full text-center text-[11.5px] leading-[14px] text-[var(--fg)]">
                {bare(f.name)}
              </span>
              <span className="mt-0.5 w-full truncate text-center text-[11px] text-[var(--muted)]">
                {f.meta}
              </span>
            </motion.button>
          );
        })}
      </div>
      <div className="-mx-1 mt-1 flex items-center gap-2 border-t border-[var(--line)] px-3 pb-1 pt-2">
        <span className="tnum text-[12.5px] text-[var(--muted)]">
          {on.length ? `${on.length} of ${items.length} picked` : "Pick the pages to attach"}
        </span>
        <button
          type="button"
          disabled={!on.length}
          onClick={() => onAttach(on.map((id) => items.find((f) => f.id === id)!))}
          className="m-primary ml-auto flex h-8 items-center rounded-[10px] px-3 text-[13px] font-semibold disabled:opacity-50"
        >
          {on.length > 1 ? `Attach ${on.length} pages` : "Attach"}
        </button>
      </div>
    </>
  );
}

export function AttachMenu({
  claim,
  systems,
  onFiles,
  onAttach,
}: {
  claim: ClaimFiles | null;
  systems: Record<string, Pick[]>;
  onFiles: (files: FileList) => void;
  onAttach: (picked: Pick[], source?: Conn) => void;
}) {
  const [view, setView] = useState<View>({ id: "home" });
  const [dir, setDir] = useState(1);
  const [over, setOver] = useState(false);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const go = (v: View) => {
    setDir(v.id === "home" ? -1 : 1);
    setView(v);
  };
  const key = view.id === "system" ? `system-${view.conn.id}` : view.id;
  const records = RECORDS.filter(
    (r) => !query.trim() || `${r.name} ${r.who} ${r.meta}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <motion.div
      role="menu"
      aria-label="Attach"
      layout
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.97 }}
      transition={SPRING}
      style={{ transformOrigin: "bottom left", borderRadius: 14 }}
      className="m-menu absolute bottom-full left-0 z-30 mb-2.5 w-[min(360px,calc(100vw-24px))] overflow-hidden p-1"
    >
      <input
        ref={input}
        type="file"
        multiple
        hidden
        onChange={(e) => e.target.files?.length && onFiles(e.target.files)}
      />
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.div
          key={key}
          custom={dir}
          variants={{
            enter: (d: number) => ({ x: d * 32, opacity: 0 }),
            center: { x: 0, opacity: 1 },
            exit: (d: number) => ({ x: d * -32, opacity: 0 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={SOFT}
        >
          {view.id === "home" && (
            <>
              <button
                type="button"
                onClick={() => input.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(true);
                }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setOver(false);
                  if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
                }}
                className={`group flex h-[76px] w-full flex-col items-center justify-center gap-1 rounded-[10px] border border-dashed text-center transition-colors ${over ? "border-[var(--primary)] bg-[var(--primary-tint)]" : "border-[var(--line-strong)] hover:border-[var(--primary)] hover:bg-[var(--primary-tint)]"}`}
              >
                <span className="flex items-center gap-2 text-[13px] font-medium text-[var(--fg)]">
                  <Ic
                    icon={over ? CloudArrowUpIcon : UploadSimpleIcon}
                    size={16}
                    className={`transition-colors ${over ? "text-[var(--primary-ink)]" : "text-[var(--icon)] group-hover:text-[var(--primary-ink)]"}`}
                  />
                  {over ? (
                    "Let go to attach"
                  ) : (
                    <span>
                      Drop files here or <span className="text-[var(--primary-ink)]">browse</span>
                    </span>
                  )}
                </span>
                <span className="text-[12px] text-[var(--muted)]">
                  PDF, Word or images from this computer
                </span>
              </button>
              <div className={`mt-1 grid gap-1 ${claim ? "grid-cols-2" : "grid-cols-1"}`}>
                {[
                  ...(claim
                    ? [
                        {
                          id: "claim",
                          label: claim.label,
                          note: claim.id,
                          icon: FolderOpenIcon,
                          to: { id: "claim" } as View,
                        },
                      ]
                    : []),
                  {
                    id: "link",
                    label: "Link a record",
                    note: "Any record in Rounds",
                    icon: LinkSimpleIcon,
                    to: { id: "link" } as View,
                  },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => go(c.to)}
                    className="m-btn flex h-11 min-w-0 items-center gap-2.5 rounded-[10px] px-1.5 text-left"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-[4px] bg-[var(--well)] text-[var(--icon)]">
                      <Ic icon={c.icon} size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium leading-[18px] text-[var(--fg)]">
                        {c.label}
                      </span>
                      <span className="tnum block truncate text-[12px] leading-[16px] text-[var(--muted)]">
                        {c.note}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="-mx-1 mb-1 mt-2 h-px bg-[var(--line)]" />
              <div className="flex h-7 items-center px-2.5 text-[11px] font-medium uppercase tracking-[0.07em] text-[var(--faint)]">
                From connected systems
              </div>
              {SYSTEMS.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => go({ id: "system", conn: k })}
                  className="group m-part flex h-9 w-full items-center gap-2.5 rounded-[10px] px-1.5 text-left"
                >
                  <ConnLogo c={k} size={24} radius={4} pad={5} />
                  <span className="truncate text-[13px] font-medium text-[var(--fg)]">{k.name}</span>
                  <span className="ml-auto truncate pl-2 text-[12.5px] text-[var(--muted)]">{k.usedFor}</span>
                  <Ic
                    icon={CaretRightIcon}
                    size={12}
                    className="shrink-0 text-[var(--faint)] transition-transform group-hover:translate-x-0.5"
                  />
                </button>
              ))}
            </>
          )}
          {view.id === "claim" && claim && (
            <>
              <MenuHead
                onBack={() => go({ id: "home" })}
                tile={
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--primary-30)] text-[var(--primary-ink)]">
                    <Ic icon={FolderOpenIcon} size={15} />
                  </span>
                }
                title={claim.label}
                note={[claim.id, claim.who].filter(Boolean).join(" · ")}
              />
              <Shelf
                items={claim.files}
                empty={`No files on ${claim.id} yet.`}
                onAttach={(p) => onAttach(p)}
              />
            </>
          )}
          {view.id === "system" && (
            <>
              <MenuHead
                onBack={() => go({ id: "home" })}
                tile={<ConnLogo c={view.conn} size={32} radius={8} pad={6} />}
                title={view.conn.name}
                note={`${claim ? `For ${claim.id} · ` : ""}${view.conn.usedFor}`}
              />
              <Shelf
                items={systems[view.conn.id] ?? []}
                source={view.conn}
                empty={`Rounds hasn't pulled anything from ${view.conn.name}${claim ? ` for ${claim.id}` : ""} yet.`}
                onAttach={(p) => onAttach(p, view.conn)}
              />
            </>
          )}
          {view.id === "link" && (
            <>
              <MenuHead
                onBack={() => go({ id: "home" })}
                tile={
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--well-2)] text-[var(--icon)]">
                    <Ic icon={LinkSimpleIcon} size={15} />
                  </span>
                }
                title="Link a record"
                note="A claim, request, visit or payment"
              />
              <label className="m-field mx-1.5 mb-1.5 flex h-9 items-center gap-2 rounded-[10px] bg-[var(--paper)] px-2.5">
                <Ic icon={MagnifyingGlassIcon} size={15} className="shrink-0 text-[var(--muted)]" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Name, claim or request"
                  className="min-w-0 flex-1 bg-transparent text-[13px] outline-none"
                />
              </label>
              <div className="flex min-h-[120px] flex-col gap-0.5">
                {records.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onAttach([r])}
                    className="m-part flex h-12 w-full items-center gap-3 rounded-[10px] px-2.5 text-left"
                  >
                    <Face name={r.who ?? ""} size={28} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-[var(--fg)]">{r.who}</span>
                      <span className="block truncate text-[12px] text-[var(--muted)]">{r.meta}</span>
                    </span>
                    <span className="tnum shrink-0 text-[12px] text-[var(--muted)]">{r.name}</span>
                  </button>
                ))}
                {!records.length && (
                  <p className="px-3 py-6 text-center text-[13px] text-[var(--muted)]">
                    No records match “{query}”.
                  </p>
                )}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
