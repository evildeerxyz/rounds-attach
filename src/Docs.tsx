import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { Ic } from "./icons";
import { REPO, SITE, X_HANDLE } from "./Header";

/* How to add the composer to another app: with a coding agent in one prompt, or by hand. */

const PROMPT = `Add Rounds Attach to this app.

1. Clone ${REPO} into a temporary folder and read its AGENTS.md.
2. Copy the component files it lists into our components folder.
3. Install the packages it lists and load its styles.css once.
4. Render <Composer /> where we reply to messages, and send its text
   and files through our existing send function.

Keep its look as it is.`;

const tools = [
  {
    id: "claude",
    name: "Claude Code",
    steps: [
      { text: "Open your project in a terminal and start Claude Code.", code: "cd your-app\nclaude" },
      { text: "Paste the prompt and press Enter. Claude Code clones the repo, reads AGENTS.md and makes the changes, asking before it runs commands or edits files." },
    ],
  },
  {
    id: "codex",
    name: "Codex",
    steps: [
      { text: "Open your project in a terminal and start Codex.", code: "cd your-app\ncodex" },
      { text: "Paste the prompt and press Enter. Codex works through the same four steps; review its changes before you accept them." },
    ],
  },
  {
    id: "cursor",
    name: "Cursor",
    steps: [
      { text: "Open your project in Cursor and start a new chat in Agent mode." },
      { text: "Paste the prompt. The agent runs the clone and install in Cursor's terminal; accept each command and review the diff." },
    ],
  },
  {
    id: "other",
    name: "Other tools",
    steps: [
      { text: "Windsurf, GitHub Copilot, Gemini CLI, Cline and other coding agents: paste the same prompt. All it needs is git and npm." },
      { text: "Agents that read the web can also use the plain-text guide.", code: `${SITE}/llms.txt` },
    ],
  },
] as const;

const install = `npm install motion @phosphor-icons/react boring-avatars @fontsource-variable/geist`;
const usage = `import { FileXIcon } from "@phosphor-icons/react";
import { Composer } from "./components/attach/Composer";
import { CLAIM, CLAIM_FILES, SYSTEM_FILES } from "./components/attach/files";
import "@fontsource-variable/geist";
import "./components/attach/styles.css";

export function Reply() {
  return (
    <div className="rd" data-theme="light">
      <Composer
        to="Denials agent"
        about={{ id: CLAIM, who: "Maria Delgado", icon: FileXIcon }}
        due="Dec 18"
        claim={{ label: "Claim files", id: CLAIM, who: "Maria Delgado", files: CLAIM_FILES }}
        systems={SYSTEM_FILES}
        onSend={({ text, files }) => sendReply(text, files)} // your own send
      />
    </div>
  );
}`;

const props: [string, string, string][] = [
  ["to", "string", "Who the reply goes to. It shows in the placeholder."],
  ["onSend", "({ text, files }) => void", "Called on send with the words and the attachments. Files are descriptors (name, kind, source, size), not uploads."],
  ["claim", "{ label, id, who?, files }", "The files on the record, offered first in the attach menu."],
  ["systems", "Record<string, Pick[]>", "Files per connected system, keyed by the ids in sources.ts."],
  ["about", "{ id, who?, icon }", "The record the reply is about, shown in the reply's foot."],
  ["due", "string", "A due date, shown as a tag beside the record."],
];

const files: [string, string][] = [
  ["Composer.tsx", "The reply box: the words, the pile of pages, the tools and send."],
  ["AttachMenu.tsx", "The attach menu: drop or browse, claim files, linked records and connected systems."],
  ["Attachments.tsx", "The pile, linked record cards and the page reader."],
  ["Tools.tsx", "The foot's tools, mentions and saved replies."],
  ["PaperPage.tsx", "Each file drawn as its first page."],
  ["files.ts, sources.ts", "Sample files, systems and people. Replace them with yours."],
  ["brand.tsx, Face.tsx, icons.tsx", "The app tile, logo tiles, avatars and the icon wrapper."],
  ["styles.css", "Colours for light and dark, the button and menu materials. Starts with Tailwind's import."],
];

function Code({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* the text stays selectable */
    }
  }
  return (
    <div className="mt-3 overflow-hidden rounded-[12px] border border-[var(--line-strong)] bg-[var(--well)]">
      <div className="flex h-9 items-center border-b border-[var(--line-strong)] pr-1 pl-3.5 text-[12px] font-medium text-[var(--muted)]">
        {label ?? "Terminal"}
        <button
          type="button"
          onClick={copy}
          className="m-part ml-auto flex h-7 items-center gap-1.5 rounded-[8px] px-2 text-[12px] font-medium text-[var(--fg-2)]"
        >
          <Ic icon={copied ? CheckIcon : CopyIcon} size={13} />
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-3.5 py-3 font-[inherit] text-[13px] leading-[1.7] font-medium whitespace-pre text-[var(--fg-2)]">
        <code className="font-[inherit]">{code}</code>
      </pre>
    </div>
  );
}

function Section({ id, n, title, note, children }: { id: string; n: string; title: string; note: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-[var(--line)] pt-10 pb-12">
      <div className="flex items-baseline gap-3">
        <span className="tnum text-[13px] font-semibold text-[var(--primary-ink)]">{n}</span>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--fg)]">{title}</h2>
      </div>
      <p className="mt-2 text-[14px] leading-[1.6] text-[var(--muted)]">{note}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Step({ n, text, children }: { n: number; text: ReactNode; children?: ReactNode }) {
  return (
    <li className="relative pb-7 pl-10 last:pb-0">
      <span className="tnum absolute top-0 left-0 flex size-6 items-center justify-center rounded-full bg-[var(--primary-30)] text-[12px] font-semibold text-[var(--primary-ink)]">
        {n}
      </span>
      <p className="pt-0.5 text-[14px] leading-[1.6] text-[var(--fg-2)]">{text}</p>
      {children}
    </li>
  );
}

export function Docs() {
  const [tool, setTool] = useState<(typeof tools)[number]["id"]>("claude");
  const open = tools.find((t) => t.id === tool)!;
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <main className="mx-auto w-full max-w-[760px] px-4 pt-[104px] pb-16 sm:px-6 sm:pt-[128px]">
      <p className="text-[13px] font-semibold text-[var(--primary-ink)]">Docs</p>
      <h1 className="mt-2 text-[30px] leading-[1.15] font-semibold tracking-[-0.03em] text-[var(--fg)] sm:text-[36px]">
        Add Rounds Attach to your app
      </h1>
      <p className="mt-3 max-w-[560px] text-[15px] leading-[1.6] text-[var(--muted)]">
        A reply box where files are paper. Give your coding agent one prompt, or copy the components in by hand. It&apos;s
        React 19 and Tailwind CSS v4, MIT licensed.
      </p>
      <nav aria-label="On this page" className="mt-7 mb-12 flex flex-wrap gap-2">
        {[
          ["agent", "With a coding agent"],
          ["hand", "By hand"],
          ["props", "Props"],
          ["files", "What's in src"],
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => jump(id)} className="m-btn h-8 rounded-[10px] px-3 text-[13px] font-medium">
            {label}
          </button>
        ))}
      </nav>

      <Section id="agent" n="01" title="With a coding agent" note="Pick your tool. The prompt is the same for all of them.">
        <div role="tablist" aria-label="Coding tool" className="m-track flex w-full gap-0.5 overflow-x-auto rounded-[12px] p-1 sm:w-fit">
          {tools.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tool === t.id}
              onClick={() => setTool(t.id)}
              className={`relative flex h-8 shrink-0 items-center rounded-[8px] px-3 text-[13px] font-medium transition-colors ${tool === t.id ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"}`}
            >
              {tool === t.id && (
                <motion.span layoutId="tool" className="m-thumb absolute inset-0 rounded-[8px]" transition={{ type: "spring", stiffness: 440, damping: 34 }} />
              )}
              <span className="relative">{t.name}</span>
            </button>
          ))}
        </div>
        <motion.ol key={tool} role="tabpanel" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="mt-6">
          {open.steps.map((s, i) => (
            <Step key={i} n={i + 1} text={s.text}>
              {"code" in s && <Code code={s.code} label={s.code.startsWith("http") ? "Guide for agents" : "Terminal"} />}
            </Step>
          ))}
        </motion.ol>
        <Code code={PROMPT} label="The prompt" />
      </Section>

      <Section id="hand" n="02" title="By hand" note="In any React 19 app that uses Tailwind CSS v4.">
        <ol>
          <Step n={1} text="Get the code.">
            <Code code={`git clone ${REPO}.git`} />
          </Step>
          <Step
            n={2}
            text={
              <>
                Copy everything in <b className="font-semibold">src/</b> except <b className="font-semibold">main.tsx</b>,{" "}
                <b className="font-semibold">App.tsx</b>, <b className="font-semibold">Appearance.tsx</b>,{" "}
                <b className="font-semibold">Header.tsx</b> and <b className="font-semibold">Docs.tsx</b> (they&apos;re this site) into one folder, for example
                src/components/attach.
              </>
            }
          />
          <Step n={3} text="Install what it uses.">
            <Code code={install} />
          </Step>
          <Step
            n={4}
            text="Import styles.css once. It starts with @import &quot;tailwindcss&quot;; delete that line if your app already imports Tailwind."
          />
          <Step n={5} text="Render it inside an element with the rd class and a data-theme of light or dark.">
            <Code code={usage} label="Reply.tsx" />
          </Step>
        </ol>
      </Section>

      <Section id="props" n="03" title="Props" note="Composer is the only part you render. Only to and onSend are needed.">
        <div className="overflow-hidden rounded-[12px] border border-[var(--line-strong)]">
          {props.map(([name, type, what]) => (
            <div key={name} className="grid gap-1 border-b border-[var(--line)] px-4 py-3 last:border-b-0 sm:grid-cols-[150px_1fr] sm:gap-4">
              <div>
                <div className="text-[13.5px] font-semibold text-[var(--fg)]">{name}</div>
                <div className="mt-0.5 text-[12px] break-words text-[var(--muted)]">{type}</div>
              </div>
              <p className="text-[13.5px] leading-[1.55] text-[var(--fg-2)]">{what}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[13.5px] leading-[1.6] text-[var(--muted)]">
          Uploads are simulated. To send real files, keep the File objects in addFiles in Composer.tsx and replace the
          progress timer with your upload.
        </p>
      </Section>

      <Section id="files" n="04" title="What's in src" note="Small files, each doing one thing.">
        <div className="overflow-hidden rounded-[12px] border border-[var(--line-strong)]">
          {files.map(([name, what]) => (
            <div key={name} className="grid gap-1 border-b border-[var(--line)] px-4 py-3 last:border-b-0 sm:grid-cols-[220px_1fr] sm:gap-4">
              <div className="text-[13.5px] font-semibold text-[var(--fg)]">{name}</div>
              <p className="text-[13.5px] leading-[1.55] text-[var(--fg-2)]">{what}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[13.5px] leading-[1.6] text-[var(--muted)]">
          The logos in src/logos belong to their owners and aren&apos;t covered by the MIT license. Swap them for your own
          systems.
        </p>
      </Section>

      <footer className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--line)] pt-6 text-[13px] text-[var(--muted)]">
        <span>
          Made by{" "}
          <a className="font-medium text-[var(--fg-2)] hover:underline" href={`https://x.com/${X_HANDLE}`} target="_blank" rel="noreferrer">
            @{X_HANDLE}
          </a>
        </span>
        <a className="font-medium text-[var(--fg-2)] hover:underline" href={REPO} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <span>MIT license</span>
      </footer>
    </main>
  );
}
