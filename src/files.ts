import type { Icon } from "@phosphor-icons/react";
import type { Transition } from "motion/react";
import type { Conn } from "./sources";
export const SPRING: Transition = { type: "spring", visualDuration: 0.32, bounce: 0.18 };
export const SOFT: Transition = { type: "spring", visualDuration: 0.24, bounce: 0 };
export const BOUNCY: Transition = { type: "spring", visualDuration: 0.42, bounce: 0.32 };

/* ---------- what can be attached ---------- */

export type Kind = "pdf" | "image" | "doc" | "record";
/** how a file's first page looks when it's drawn as paper */
export type Look =
  "letter" | "report" | "notes" | "xray" | "contract" | "remit" | "elig" | "fax" | "record" | "photo";
export type Pick = { id: string; name: string; meta: string; kind: Kind; look: Look; who?: string };
export type Attachment = Pick & { key: string; source?: Conn; progress: number; size?: string };

export const CLAIM = "CLM-2610-0517";
export const CLAIM_FILES: Pick[] = [
  { id: "c1", name: "Appeal letter, Maria Delgado.pdf", meta: "2 pages", kind: "pdf", look: "letter" },
  { id: "c2", name: "Therapy visits, Mar to Aug.pdf", meta: "24 visits", kind: "pdf", look: "notes" },
  { id: "c3", name: "X-ray report, Aug 14.pdf", meta: "1 page", kind: "pdf", look: "report" },
];
export const RECORDS: Pick[] = [
  {
    id: "r1",
    name: "CLM-2610-0517",
    meta: "Denial · Total knee replacement",
    who: "Maria Delgado",
    kind: "record",
    look: "record",
  },
  {
    id: "r2",
    name: "PA-26-1171",
    meta: "Prior auth · Physical therapy, 12 visits",
    who: "Kenneth Young",
    kind: "record",
    look: "record",
  },
  {
    id: "r3",
    name: "CLM-2609-0233",
    meta: "Denial · Gallbladder removal",
    who: "Rachel Kelly",
    kind: "record",
    look: "record",
  },
  {
    id: "r4",
    name: "CLM-2609-0266",
    meta: "Underpayment · Knee replacement",
    who: "Douglas Fox",
    kind: "record",
    look: "record",
  },
  {
    id: "r5",
    name: "V-88214",
    meta: "Eligibility · Annual wellness visit",
    who: "Dorothy Baker",
    kind: "record",
    look: "record",
  },
];
/** what each connected system holds for this claim */
export const SYSTEM_FILES: Record<string, Pick[]> = {
  epic: [
    { id: "e1", name: "Operative report, Sep 16.pdf", meta: "Dr. James Holt", kind: "pdf", look: "report" },
    {
      id: "e2",
      name: "Physical therapy notes, Mar to Aug.pdf",
      meta: "24 visits",
      kind: "pdf",
      look: "notes",
    },
    { id: "e3", name: "X-ray, right knee, Aug 14.png", meta: "Bone on bone", kind: "image", look: "xray" },
    { id: "e4", name: "Injection notes, May and Jul.pdf", meta: "2 visits", kind: "pdf", look: "notes" },
  ],
  sharepoint: [
    { id: "s1", name: "UnitedHealthcare contract 2026.pdf", meta: "48 pages", kind: "pdf", look: "contract" },
    {
      id: "s2",
      name: "Appeal letter, medical necessity.docx",
      meta: "Template",
      kind: "doc",
      look: "letter",
    },
    { id: "s3", name: "UHC policy, knee replacement.pdf", meta: "6 pages", kind: "pdf", look: "contract" },
  ],
  availity: [
    {
      id: "a1",
      name: "Remittance, CLM-2610-0517.pdf",
      meta: "Denied Oct 19, CO-50",
      kind: "pdf",
      look: "remit",
    },
    {
      id: "a2",
      name: "Eligibility response, Sep 2.pdf",
      meta: "Active, Choice Plus PPO",
      kind: "pdf",
      look: "elig",
    },
  ],
  efax: [
    { id: "f1", name: "Fax from Dr. Holt's office, Oct 22.pdf", meta: "3 pages", kind: "pdf", look: "fax" },
  ],
};
export const kindOf = (name: string): Kind =>
  /\.(png|jpe?g|gif|webp|heic)$/i.test(name)
    ? "image"
    : /\.(docx?|pages|txt|rtf)$/i.test(name)
      ? "doc"
      : "pdf";
export const lookOf = (kind: Kind, name: string): Look =>
  kind === "image"
    ? /x-?ray/i.test(name)
      ? "xray"
      : "photo"
    : kind === "doc" || /letter/i.test(name)
      ? "letter"
      : /fax/i.test(name)
        ? "fax"
        : "report";
export const sizeOf = (b: number) =>
  b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
/** made-up sizes for the files that come from a system, fixed per file */
export const sizeFor = (p: Pick) => {
  let h = 7;
  for (const ch of p.id + p.name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return p.kind === "image" ? `${(1.2 + (h % 30) / 10).toFixed(1)} MB` : `${120 + (h % 700)} KB`;
};
let seq = 0;
export const keyOf = () => `a${++seq}`;
export const extOf = (name: string) => (name.match(/\.([a-z0-9]+)$/i)?.[1] ?? "").toUpperCase();
/** the name without its extension, for places that show the type another way */
export const bare = (name: string) => name.replace(/\.[a-z0-9]+$/i, "");

/** a real file from the computer, as a pick */
export const fromFile = (f: File): Attachment => {
  const kind = kindOf(f.name);
  return {
    id: `local:${f.name}:${f.size}:${f.lastModified}`,
    key: keyOf(),
    name: f.name,
    meta: "From this computer",
    kind,
    look: lookOf(kind, f.name),
    progress: 0,
    size: sizeOf(f.size),
  };
};

export type ClaimFiles = { label: string; id: string; who?: string; files: Pick[] };
export type About = { id: string; who?: string; icon: Icon };

export const ROT = [-4, 3, -2, 4.5, -3, 2.5, -4.5, 3.5];
export const PAGE_SHADOW =
  "shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.08),0_6px_14px_-6px_rgb(0_0_0/0.22)]";
