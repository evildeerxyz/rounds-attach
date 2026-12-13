import {
  AtIcon,
  CheckIcon,
  CloudArrowUpIcon,
  LightningIcon,
  PaperclipIcon,
  PaperPlaneRightIcon,
  XIcon,
} from "@phosphor-icons/react";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type DragEvent } from "react";

import { type Conn } from "./sources";
import { Ic } from "./icons";

import {
  BOUNCY,
  fromFile,
  keyOf,
  sizeFor,
  SOFT,
  SPRING,
  type About,
  type Attachment,
  type ClaimFiles,
  type Pick,
} from "./files";
import { Face } from "./Face";
import { AttachMenu } from "./AttachMenu";
import { Pile, LinkCard, Reader } from "./Attachments";
import { Tool, MentionMenu, SavedMenu, TEAM, mentionNode, readReply } from "./Tools";
export function Composer({
  to,
  about = null,
  due = null,
  claim = null,
  systems = {},
  onSend,
}: {
  to: string;
  about?: About | null;
  due?: string | null;
  claim?: ClaimFiles | null;
  systems?: Record<string, Pick[]>;
  onSend: (m: { text: string; files: Attachment[] }) => void;
}) {
  const [menu, setMenu] = useState<null | "attach" | "mention" | "saved">(null);
  const open = menu === "attach";
  const setOpen = (v: boolean) => setMenu(v ? "attach" : null);
  // the name typed after "@", while the mention menu is open from typing
  const [mentionQuery, setMentionQuery] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  // Escape closes a menu or the page being read
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(null);
      setPreview(null);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [tossing, setTossing] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [dragging, setDragging] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  // where the caret was, so a mention picked from the toolbar lands there
  const caret = useRef<Range | null>(null);

  useEffect(() => {
    if (!menu) return;
    const down = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node) && !(e.target as Element).closest?.("[data-keep-open]"))
        setOpen(false);
    };
    document.addEventListener("mousedown", down);
    return () => document.removeEventListener("mousedown", down);
  }, [menu]);
  // pages print as they upload: about a second each
  const uploading = files.some((f) => f.progress < 100);
  useEffect(() => {
    if (!uploading) return;
    const t = window.setInterval(
      () =>
        setFiles((fs) =>
          fs.map((f) => (f.progress >= 100 ? f : { ...f, progress: Math.min(100, f.progress + 6) })),
        ),
      60,
    );
    return () => window.clearInterval(t);
  }, [uploading]);

  const addFiles = (list: FileList) => {
    const incoming = Array.from(list, fromFile);
    setDragging(false);
    setFiles((fs) => {
      const ids = new Set(fs.map((f) => f.id));
      const unique = incoming.filter((f) => {
        if (ids.has(f.id)) return false;
        ids.add(f.id);
        return true;
      });
      return [...fs, ...unique];
    });
    setOpen(false);
  };
  const addPicks = (picked: Pick[], source?: Conn) => {
    const incoming = picked.map((p) => ({
      ...p,
      key: keyOf(),
      source,
      progress: p.kind === "record" ? 100 : 0,
      size: p.kind === "record" ? undefined : sizeFor(p),
    }));
    setFiles((fs) => [
      ...fs,
      ...incoming.filter((p) => !fs.some((f) => f.id === p.id && f.source === source)),
    ]);
    setOpen(false);
    area.current?.focus();
  };
  const toss = (k: string) => {
    if (k.startsWith("toss:")) {
      const key = k.slice(5);
      setPreview((p) => (p === key ? null : p));
      setTossing((t) => [...t, key]);
    } else {
      setFiles((fs) => fs.filter((f) => f.key !== k));
      setTossing((t) => t.filter((x) => x !== k));
    }
  };
  const ready = !!(text.trim() || files.length) && !uploading && !tossing.length;
  /** set what's in the reply and put the caret at the end */
  const fill = (t: string) => {
    const el = area.current;
    if (!el) return;
    el.textContent = t;
    el.focus();
    const r = document.createRange();
    r.selectNodeContents(el);
    r.collapse(false);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(r);
    setText(readReply(el));
  };
  const send = () => {
    if (!ready) return;
    onSend({ text: text.trim(), files });
    if (area.current) area.current.textContent = "";
    caret.current = null;
    setMenu(null);
    setMentionQuery("");
    setText("");
    setFiles([]);
    setPreview(null);
  };
  /** the "@name" just typed before the caret, if any */
  const typedAt = () => {
    const sel = window.getSelection();
    if (!sel?.rangeCount) return null;
    const r = sel.getRangeAt(0);
    const node = r.startContainer;
    if (node.nodeType !== Node.TEXT_NODE || !area.current?.contains(node)) return null;
    const m = (node.textContent ?? "")
      .slice(0, r.startOffset)
      .replace(/\u00a0/g, " ")
      .match(/(^|\s)@(\w*)$/);
    return m ? { node, end: r.startOffset, query: m[2] } : null;
  };
  /** put someone's face and name where the "@" was typed, or at the caret */
  const mention = (id: string) => {
    const el = area.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection()!;
    let r: Range;
    const at = typedAt();
    if (at) {
      r = document.createRange();
      r.setStart(at.node, at.end - at.query.length - 1);
      r.setEnd(at.node, at.end);
      r.deleteContents();
    } else if (caret.current && el.contains(caret.current.startContainer)) r = caret.current.cloneRange();
    else {
      r = document.createRange();
      r.selectNodeContents(el);
      r.collapse(false);
    }
    const chip = mentionNode(id);
    const space = document.createTextNode("\u00a0");
    r.insertNode(space);
    r.insertNode(chip);
    r.setStartAfter(space);
    r.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r);
    setText(readReply(el));
    setMenu(null);
    setMentionQuery("");
  };
  const pickSaved = (t: string) => {
    fill(t);
    setMenu(null);
  };
  /** after every change: keep the text, and open the people while an "@name" is being typed */
  const typed = () => {
    const el = area.current;
    if (!el) return;
    setText(readReply(el));
    const at = typedAt();
    if (at) {
      setMentionQuery(at.query);
      setMenu("mention");
    } else if (menu === "mention") {
      setMenu(null);
      setMentionQuery("");
    }
  };
  const previewed = files.find((f) => f.key === preview);
  // pages go in the pile; linked records are cards of their own
  const pages = files.filter((f) => f.kind !== "record");
  const links = files.filter((f) => f.kind === "record");
  const total = pages.length;

  return (
    <>
      <div
        onDragOver={(e: DragEvent) => {
          e.preventDefault();
          if (e.dataTransfer.types.includes("Files")) setDragging(true);
        }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
        }}
        ref={wrap}
        className={`m-menu relative w-full rounded-[18px] p-1 outline outline-[3px] outline-offset-0 transition-[outline-color] duration-150 ${dragging ? "outline-[var(--primary-ring)]" : "outline-transparent focus-within:outline-[var(--primary-ring)]"}`}
      >
        <AnimatePresence>
          {menu === "attach" && (
            <AttachMenu key="attach" claim={claim} systems={systems} onFiles={addFiles} onAttach={addPicks} />
          )}
          {menu === "mention" && <MentionMenu key="mention" query={mentionQuery} onPick={mention} />}
          {menu === "saved" && <SavedMenu key="saved" onPick={pickSaved} />}
        </AnimatePresence>
        <AnimatePresence>
          {dragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-2 rounded-[18px] bg-[var(--primary-tint)] text-[13px] font-semibold text-[var(--primary-ink)]"
            >
              <Ic icon={CloudArrowUpIcon} size={18} />
              Let go to put them on the reply
            </motion.div>
          )}
        </AnimatePresence>
        {/* the pile, above the words; no exit animation here, so on send the pages fly to the thread */}
        <motion.div
          initial={false}
          animate={{ height: total ? 116 : 0 }}
          transition={SPRING}
          className={total ? "" : "overflow-hidden"}
        >
          <div className="px-4 pt-5">
            <Pile
              files={pages}
              w={60}
              step={18}
              preview={preview}
              onOpen={(key) => {
                setMenu(null);
                setPreview(key);
              }}
              onToss={toss}
              tossing={tossing}
              fresh
              label={
                total ? (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ ...SOFT, delay: 0.25 }}
                    className="tnum pb-1 text-[12px] leading-[16px] text-[var(--muted)]"
                  >
                    <span className="flex items-center gap-1.5">
                      {total === 1 ? "1 page" : `${total} pages`}
                      {/* one tick for the whole pile once every page is up (a tick on each page overlapped in the pile) */}
                      <AnimatePresence>
                        {!uploading && (
                          <motion.span
                            key={total}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={BOUNCY}
                            className="flex size-[15px] items-center justify-center rounded-full bg-[var(--primary)] text-white"
                          >
                            <Ic icon={CheckIcon} size={9} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                    <span className="block text-[var(--faint)]">
                      {uploading
                        ? `Uploading ${pages.filter((f) => f.progress >= 100).length} of ${total}`
                        : "Drag one away to remove it"}
                    </span>
                  </motion.span>
                ) : null
              }
            />
          </div>
        </motion.div>
        {/* linked records, in a row of their own (no exit animation, so on send they fly up too) */}
        <motion.div
          initial={false}
          animate={{ height: links.length ? "auto" : 0 }}
          transition={SPRING}
          className={links.length ? "" : "overflow-hidden"}
        >
          <div className={`flex flex-wrap gap-2 px-3 ${total ? "pt-1" : "pt-3"}`}>
            {links.map((r) => (
              <LinkCard
                key={r.key}
                r={r}
                fresh
                onRemove={() => setFiles((fs) => fs.filter((x) => x.key !== r.key))}
              />
            ))}
          </div>
        </motion.div>
        <div className="relative">
          {!text.trim() && (
            <span className="pointer-events-none absolute left-3.5 top-3 text-[13.5px] leading-[22px] text-[var(--faint)]">
              Reply to {to}, @ to mention someone
            </span>
          )}
          <div
            ref={area}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-multiline
            aria-label="Reply"
            onInput={typed}
            onKeyUp={() => menu === "mention" && typed()}
            onBlur={() => {
              const sel = window.getSelection();
              if (sel?.rangeCount && area.current?.contains(sel.getRangeAt(0).startContainer))
                caret.current = sel.getRangeAt(0).cloneRange();
            }}
            onPaste={(e) => {
              // words only, never someone else's formatting
              e.preventDefault();
              document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (menu === "mention") {
                  const who = TEAM.find((p) => p.name.toLowerCase().includes(mentionQuery.toLowerCase()));
                  if (who) return mention(who.id);
                }
                send();
              } else if (e.key === "Enter") {
                e.preventDefault();
                document.execCommand("insertLineBreak");
              }
            }}
            className="block max-h-[120px] min-h-[46px] w-full overflow-y-auto whitespace-pre-wrap break-words px-3.5 pb-1.5 pt-3 text-[13.5px] leading-[22px] text-[var(--fg)] outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1.5">
          <Tool
            icon={PaperclipIcon}
            label="Attach files"
            on={menu === "attach"}
            onClick={() => setMenu(menu === "attach" ? null : "attach")}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={open ? "x" : "clip"}
                initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
                transition={BOUNCY}
                className="flex"
              >
                <Ic icon={open ? XIcon : PaperclipIcon} size={open ? 15 : 16} />
              </motion.span>
            </AnimatePresence>
          </Tool>
          <Tool
            icon={AtIcon}
            label="Mention someone"
            on={menu === "mention"}
            onClick={() => (menu === "mention" ? setMenu(null) : (setMentionQuery(""), setMenu("mention")))}
          />
          <Tool
            icon={LightningIcon}
            label="Saved replies"
            on={menu === "saved"}
            onClick={() => setMenu(menu === "saved" ? null : "saved")}
          />
          <span className="mx-1.5 hidden h-4 w-px bg-[var(--line-strong)] sm:block" />
          {/* what this reply is about, and when it's due; on a phone they sit on their own line above the tools */}
          <span className="order-first flex min-w-0 basis-full items-center gap-1.5 px-1 pb-1.5 sm:order-none sm:basis-auto sm:p-0">
          {about && (
            <span className="flex h-7 min-w-0 items-center gap-1.5 whitespace-nowrap rounded-[8px] bg-[var(--well)] pl-1 pr-2 text-[12px]">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-[var(--primary-30)] text-[var(--primary-ink)]">
                <Ic icon={about.icon} size={11} />
              </span>
              <span className="tnum font-semibold text-[var(--fg)]">{about.id}</span>
              {about.who && <span className="truncate text-[var(--muted)]">{about.who}</span>}
            </span>
          )}
          {due && (
            <span className="flex h-7 shrink-0 items-center rounded-[8px] bg-[var(--t-lime)] px-2 text-[12px] font-semibold text-[var(--t-lime-ink)]">
              Due {due}
            </span>
          )}
          </span>
          <span className="ml-auto hidden pr-2 text-[12px] text-[var(--faint)] sm:block">
            <span className="rounded-[5px] bg-[var(--well)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
              ↵
            </span>{" "}
            to send
          </span>
          <motion.button
            type="button"
            onClick={send}
            disabled={!ready}
            aria-label="Send"
            whileTap={{ scale: 0.9 }}
            className="m-primary ml-auto flex size-8 shrink-0 items-center justify-center rounded-[9px] transition-opacity disabled:opacity-45 sm:ml-0"
          >
            <Ic icon={PaperPlaneRightIcon} size={14} />
          </motion.button>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none fixed left-0 top-0 size-0 overflow-hidden">
        {TEAM.map((p) => (
          <span key={p.id} data-face-sprite={p.id}>
            <Face name={p.name} size={16} />
          </span>
        ))}
      </div>
      {previewed && (
        <Reader
          f={previewed}
          onClose={() => setPreview(null)}
          onRemove={() => toss(`toss:${previewed.key}`)}
        />
      )}
    </>
  );
}
