import { type Icon } from "@phosphor-icons/react";

import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";

import { PEOPLE } from "./sources";
import { Ic } from "./icons";

import { SOFT, SPRING } from "./files";
import { Face } from "./Face";
export const TEAM = ["chris", "alicia", "ryan"].map((id) => PEOPLE[id]);
/** what the manager often says to this agent */
const SAVED = [
  { title: "Looks good, send it", text: "Looks good. Send it once the pages are in." },
  { title: "Hold for Dr. Holt", text: "Hold this until Dr. Holt signs the letter. I'll ask him today." },
  {
    title: "Add the operative report",
    text: "Add the Sep 16 operative report too, so they see what was done.",
  },
  {
    title: "If they say no again",
    text: "If they turn it down again, book a peer-to-peer call with their medical director.",
  },
];

/** a small tool in the reply's foot, with its name over it on hover */
export function Tool({
  icon,
  label,
  on,
  onClick,
  children,
}: {
  icon: Icon;
  label: string;
  on: boolean;
  onClick: () => void;
  children?: ReactNode;
}) {
  const [tip, setTip] = useState(false);
  return (
    <span className="relative" onPointerEnter={() => setTip(true)} onPointerLeave={() => setTip(false)}>
      <button
        type="button"
        onClick={onClick}
        aria-haspopup="menu"
        aria-expanded={on}
        aria-label={label}
        data-on={on}
        className={`m-part flex size-8 items-center justify-center rounded-[9px] transition-colors ${on ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"}`}
      >
        {children ?? <Ic icon={icon} size={16} />}
      </button>
      <AnimatePresence>
        {tip && !on && (
          <motion.span
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ ...SOFT, delay: 0.15 }}
            className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 -translate-x-1/2 whitespace-nowrap rounded-[8px] bg-[#18181b] px-2 py-1 text-[12px] text-white shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_6px_16px_-6px_rgb(0_0_0/0.5)]"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function SmallMenu({ title, width, children }: { title: string; width: number; children: ReactNode }) {
  return (
    <motion.div
      role="menu"
      aria-label={title}
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.97 }}
      transition={SPRING}
      style={{ transformOrigin: "bottom left", width, maxWidth: "calc(100vw - 24px)" }}
      className="m-menu absolute bottom-full left-0 z-30 mb-2.5 overflow-hidden rounded-[16px] p-1"
    >
      <div className="flex h-8 items-center px-2.5 text-[12px] text-[var(--muted)]">{title}</div>
      {children}
    </motion.div>
  );
}

export function MentionMenu({ query, onPick }: { query: string; onPick: (id: string) => void }) {
  const people = TEAM.filter((p) => !query || p.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <SmallMenu title="Mention someone" width={300}>
      {people.map((p, i) => (
        <motion.button
          key={p.id}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onPick(p.id)}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: i * 0.03 }}
          className="m-part flex h-11 w-full items-center gap-2.5 rounded-[10px] px-2 text-left"
        >
          <Face name={p.name} size={28} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium text-[var(--fg)]">{p.name}</span>
            <span className="block truncate text-[12px] text-[var(--muted)]">{p.role}</span>
          </span>
        </motion.button>
      ))}
      {!people.length && (
        <p className="px-3 py-4 text-[13px] text-[var(--muted)]">No one called “{query}”.</p>
      )}
    </SmallMenu>
  );
}

export function SavedMenu({ onPick }: { onPick: (text: string) => void }) {
  return (
    <SmallMenu title="Saved replies" width={360}>
      {SAVED.map((r, i) => (
        <motion.button
          key={r.title}
          type="button"
          onClick={() => onPick(r.text)}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: i * 0.03 }}
          className="m-part flex w-full flex-col rounded-[10px] px-2.5 py-2 text-left"
        >
          <span className="text-[13px] font-medium text-[var(--fg)]">{r.title}</span>
          <span className="truncate text-[12px] text-[var(--muted)]">{r.text}</span>
        </motion.button>
      ))}
    </SmallMenu>
  );
}

const CHIP =
  "mx-px inline-flex h-[22px] items-center gap-1 rounded-[7px] bg-[var(--primary-tint)] pl-[3px] pr-1.5 align-middle relative top-[-1px] text-[13px] font-semibold leading-none text-[var(--primary-ink)]";

/** a mention in the thread */
function MentionChip({ id }: { id: string }) {
  const p = PEOPLE[id];
  if (!p) return null;
  return (
    <span className={CHIP}>
      <Face name={p.name} size={16} />
      {p.name}
    </span>
  );
}

/** what's been sent, with its mentions drawn */
export function WithMentions({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(@\[\w+\])/)
        .map((part, i) => (/^@\[\w+\]$/.test(part) ? <MentionChip key={i} id={part.slice(2, -1)} /> : part))}
    </>
  );
}

/** the reply's contents as text, a mention as @[id] */
export function readReply(el: Node): string {
  let out = "";
  el.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) out += (n.textContent ?? "").replace(/\u00a0/g, " ");
    else if (n instanceof HTMLElement) {
      if (n.dataset.mention) out += `@[${n.dataset.mention}]`;
      else if (n.tagName === "BR") out += "\n";
      else out += (n.tagName === "DIV" && out && !out.endsWith("\n") ? "\n" : "") + readReply(n);
    }
  });
  return out;
}

/** a mention as a piece of the editable reply: the face is copied from a hidden set drawn by React */
export function mentionNode(id: string) {
  const p = PEOPLE[id];
  const chip = document.createElement("span");
  chip.contentEditable = "false";
  chip.dataset.mention = id;
  chip.className = CHIP;
  const face = document.querySelector(`[data-face-sprite="${id}"]`)?.firstElementChild?.cloneNode(true);
  if (face) chip.appendChild(face);
  chip.appendChild(document.createTextNode(p.name));
  return chip;
}
