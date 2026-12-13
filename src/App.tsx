import { FileXIcon } from "@phosphor-icons/react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useAppearance } from "./Appearance";
import { Header, type View } from "./Header";
import { Docs } from "./Docs";
import { AppTile } from "./brand";
import type { ReactNode } from "react";
import { Composer } from "./Composer";
import { SentFiles } from "./Attachments";
import { WithMentions } from "./Tools";
import { Face } from "./Face";
import { CLAIM, CLAIM_FILES, keyOf, SOFT, SYSTEM_FILES, type Attachment } from "./files";

/** the agent speaks as Rounds: the app's own tile */
function AgentFace({ size = 36 }: { size?: number }) {
  return <AppTile size={size} />;
}

type Sent = { id: string; who: "me" | "agent"; text: string; files: Attachment[] };

// the docs live at #docs, so the page works from any static host without server routes
function onHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
const viewOf = (): View => (location.hash.startsWith("#docs") ? "docs" : "demo");

export function App() {
  const { theme, mode, change } = useAppearance();
  const [session, reset] = useState(0);
  const view = useSyncExternalStore(onHash, viewOf, (): View => "demo");
  const go = (next: View) => {
    if (next === view) return;
    if (next === "docs") location.hash = "docs";
    else history.pushState(null, "", location.pathname + location.search);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    window.scrollTo({ top: 0 });
  };
  return (
    <MotionConfig reducedMotion="user">
      <div className="rd rd-appearance min-h-screen bg-[var(--paper)]" data-theme={theme}>
        <Header view={view} go={go} mode={mode} change={change} reset={() => reset((n) => n + 1)} />
        {view === "docs" ? <Docs /> : <Thread key={session} />}
      </div>
    </MotionConfig>
  );
}

function Thread() {
  const reduced = useReducedMotion();
  const bottom = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(window.clearTimeout);
  }, []);
  const [sent, setSent] = useState<Sent[]>([]);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    if (sent.length)
      bottom.current?.scrollIntoView({ block: "end", behavior: reduced ? "instant" : "smooth" });
  }, [sent.length, typing, reduced]);
  const onSend = ({ text, files }: { text: string; files: Attachment[] }) => {
    const n = files.length;
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    setTyping(false);
    setSent((s) => [...s, { id: keyOf(), who: "me", text, files }]);
    if (n) {
      timers.current.push(window.setTimeout(() => setTyping(true), 700));
      timers.current.push(
        window.setTimeout(() => {
          setTyping(false);
          setSent((s) => [
            ...s,
            {
              id: keyOf(),
              who: "agent",
              text: `Got ${n === 1 ? "it" : `all ${n}`}. I'll put ${n === 1 ? "it" : "them"} behind the letter and send the appeal on the UnitedHealthcare portal.`,
              files: [],
            },
          ]);
        }, 2100),
      );
    }
  };

  return (
    <LayoutGroup>
      <div
        role="log"
        aria-label="Conversation"
        className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 pt-[max(76px,12vh)] sm:px-6 sm:pt-[max(84px,14vh)]"
      >
        <Said face={<AgentFace />} who="Denials agent" when="8:56 AM">
          <p className="mt-1 text-[13.5px] leading-[1.6] text-[var(--fg-2)]">
            The appeal for Maria Delgado&apos;s knee replacement is ready. UnitedHealthcare wants three months
            of treatment that didn&apos;t help and an X-ray that shows the damage, and both are in Epic.
            Attach them and I&apos;ll send it. It&apos;s due Dec 18.
          </p>
        </Said>
        {sent.map((m) => (
          <motion.div key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={SOFT}>
            <Said
              face={m.who === "me" ? <Face name="Megan Torres" /> : <AgentFace />}
              who={m.who === "me" ? "Megan Torres" : "Denials agent"}
              when="Just now"
            >
              {m.text && (
                <p className="mt-1 whitespace-pre-wrap text-[13.5px] leading-[1.6] text-[var(--fg-2)]">
                  {m.who === "me" ? <WithMentions text={m.text} /> : m.text}
                </p>
              )}
              <SentFiles files={m.files} />
            </Said>
          </motion.div>
        ))}
        <AnimatePresence>
          {typing && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={SOFT}
              className="flex items-center gap-3"
            >
              <AgentFace />
              <span className="flex h-8 items-center gap-1 rounded-[10px] bg-[var(--well)] px-3">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="size-1.5 rounded-full bg-[var(--muted)]"
                    animate={reduced ? { opacity: 0.75 } : { y: [0, -3, 0], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.12 }}
                  />
                ))}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottom} className="h-[250px] sm:h-[226px]" />
      </div>

      {/* the thread fades out under the reply */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-[200px] bg-[linear-gradient(to_top,var(--paper)_55%,transparent)]" />

      <div className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6 sm:pb-8">
        <div className="w-full max-w-[720px]">
          <Composer
            to="Denials agent"
            about={{ id: CLAIM, who: "Maria Delgado", icon: FileXIcon }}
            due="Dec 18"
            claim={{ label: "Claim files", id: CLAIM, who: "Maria Delgado", files: CLAIM_FILES }}
            systems={SYSTEM_FILES}
            onSend={onSend}
          />
        </div>
      </div>
    </LayoutGroup>
  );
}
export function Said({
  face,
  who,
  when,
  children,
}: {
  face: ReactNode;
  who: string;
  when: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3">
      {face}
      <div className="min-w-0 flex-1">
        <div className="flex h-5 items-center gap-2 text-[13px]">
          <span className="font-semibold text-[var(--fg)]">{who}</span>
          <span className="text-[var(--muted)]">{when}</span>
        </div>
        {children}
      </div>
    </div>
  );
}
