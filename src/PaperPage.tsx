import type { CSSProperties } from "react";
import { extOf, type Pick, type Kind } from "./files";
/* ---------- paper: a file's first page, drawn small ---------- */

/*
  Every size inside is in em, and the page's font-size is 1% of its width, so one drawing works from a 30px tile to
  the big preview and scales evenly while it moves. Paper stays white in both themes (it's paper); only its shadow
  changes. The X-ray is film, dark in both.
*/

const INK = "#c9cbd1";
const INK_DARK = "#7d808a";
const INK_HEAD = "#2a2c33";

function Bar({
  w,
  h = 2.6,
  c = INK,
  mt = 0,
  style,
}: {
  w: string | number;
  h?: number;
  c?: string;
  mt?: number;
  style?: CSSProperties;
}) {
  return (
    <span
      className="block rounded-[1em]"
      style={{
        width: typeof w === "number" ? `${w}%` : w,
        height: `${h}em`,
        background: c,
        marginTop: `${mt}em`,
        ...style,
      }}
    />
  );
}

function Lines({ n, gap = 3.6, last = 62, c = INK }: { n: number; gap?: number; last?: number; c?: string }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <Bar key={i} w={i === n - 1 ? last : 100 - ((i * 7) % 3) * 4} mt={i ? gap : 0} c={c} />
      ))}
    </>
  );
}

/** a right knee, front on: the femur coming down, the tibia going up, almost touching (bone on bone) */
function Knee() {
  return (
    <svg viewBox="0 0 100 130" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <radialGradient id="xr-glow" cx="50%" cy="48%" r="60%">
          <stop offset="0" stopColor="#3a414d" />
          <stop offset="1" stopColor="#101317" />
        </radialGradient>
        <linearGradient id="xr-bone" x1="0" x2="1">
          <stop offset="0" stopColor="#8d96a3" />
          <stop offset="0.45" stopColor="#e4e8ee" />
          <stop offset="1" stopColor="#9aa3b0" />
        </linearGradient>
      </defs>
      <rect width="100" height="130" fill="url(#xr-glow)" />
      {/* femur: shaft, then the two condyles */}
      <path
        d="M38 0 L62 0 L63 40 C64 50 72 54 74 60 C76 66 72 70 66 70 C60 70 56 67 50 67 C44 67 40 70 34 70 C28 70 24 66 26 60 C28 54 36 50 37 40 Z"
        fill="url(#xr-bone)"
        opacity="0.92"
      />
      {/* the kneecap, faint behind */}
      <ellipse cx="50" cy="56" rx="9" ry="10" fill="#e4e8ee" opacity="0.18" />
      {/* tibia: the plateau, then the shaft; the fibula beside it */}
      <path
        d="M25 74 C34 72 42 73 50 73 C58 73 66 72 75 74 C77 80 72 84 66 88 C62 92 61 100 61 130 L39 130 C39 100 38 92 34 88 C28 84 23 80 25 74 Z"
        fill="url(#xr-bone)"
        opacity="0.92"
      />
      <path
        d="M70 90 C73 92 74 96 73 100 L71 130 L66 130 L67 100 C66 96 67 92 70 90 Z"
        fill="#c9d0da"
        opacity="0.6"
      />
      {/* the R marker */}
      <text x="9" y="16" fill="#fff" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui">
        R
      </text>
    </svg>
  );
}

const TAG: Record<Kind, { label?: string; bg: string; fg: string }> = {
  pdf: { bg: "#f7c8ca", fg: "#b4232a" },
  doc: { bg: "#cce2f4", fg: "#2a6aa3" },
  image: { bg: "#cce2f5", fg: "#317bb9" },
  record: { label: "REC", bg: "#cce2f5", fg: "#317bb9" },
};

/** a file's first page. `print` (0 to 100) shows only the top part printed, with the scan line where it's got to */
export function PaperPage({
  p,
  w,
  print = 100,
  tag = true,
  style,
  className = "",
}: {
  p: Pick;
  w: number;
  print?: number;
  tag?: boolean;
  style?: CSSProperties;
  className?: string;
}) {
  const film = p.look === "xray";
  const printing = print < 100;
  return (
    <span
      className={`relative block shrink-0 overflow-hidden ${className}`}
      style={{
        width: w,
        height: Math.round(w * 1.294),
        fontSize: w / 100,
        borderRadius: `${Math.max(3, w * 0.045)}px`,
        background: film ? "#101317" : "#ffffff",
        ...style,
      }}
    >
      <span
        className="absolute inset-0 block"
        style={{ clipPath: printing ? `inset(0 0 ${100 - print}% 0)` : undefined }}
      >
        <Sheet p={p} />
      </span>
      {printing && (
        <span
          className="absolute inset-x-0 block"
          style={{
            top: `${print}%`,
            height: "14em",
            transform: "translateY(-100%)",
            background: "linear-gradient(180deg, rgb(85 159 220 / 0) 0%, rgb(85 159 220 / 0.22) 100%)",
          }}
        >
          <span
            className="absolute inset-x-0 bottom-0 block bg-[#559fdc]"
            style={{ height: Math.max(1, w / 60) }}
          />
        </span>
      )}
      {tag && w >= 56 && (
        <span
          className="absolute font-bold tracking-[0.02em]"
          style={{
            left: "7em",
            bottom: "6em",
            fontSize: "7.5em",
            lineHeight: 1,
            padding: "0.35em 0.45em",
            borderRadius: "0.4em",
            background: TAG[p.kind].bg,
            color: TAG[p.kind].fg,
          }}
        >
          {TAG[p.kind].label ?? (extOf(p.name) || "PDF")}
        </span>
      )}
      {/* the sheet's own edge, inside, so it shows on any background */}
      <span
        className="pointer-events-none absolute inset-0 block"
        style={{
          borderRadius: "inherit",
          boxShadow: film ? "inset 0 0 0 1px rgb(255 255 255 / 0.08)" : "inset 0 0 0 1px rgb(0 0 0 / 0.07)",
        }}
      />
    </span>
  );
}

/** what's printed on the page, by its look */
function Sheet({ p }: { p: Pick }) {
  const pad: CSSProperties = { position: "absolute", inset: 0, padding: "9em 9em" };
  switch (p.look) {
    case "xray":
      return <Knee />;
    case "photo":
      return (
        <span style={{ ...pad, padding: 0 }} className="block">
          <span
            className="absolute inset-0 block"
            style={{ background: "linear-gradient(160deg, #cfe3f5 0%, #b9d5f1 55%, #9fc3e6 100%)" }}
          />
          <span
            className="absolute block rounded-full bg-white/80"
            style={{ width: "18em", height: "18em", right: "16em", top: "16em" }}
          />
          <svg viewBox="0 0 100 60" className="absolute inset-x-0 bottom-0 w-full" aria-hidden>
            <path d="M0 60 L0 34 L22 14 L40 32 L58 10 L100 46 L100 60 Z" fill="#559fdc" opacity="0.55" />
          </svg>
        </span>
      );
    case "letter":
      return (
        <span style={pad} className="block">
          <span className="flex items-center" style={{ gap: "4em" }}>
            <span className="block rounded-[1.4em] bg-[#559fdc]" style={{ width: "11em", height: "11em" }} />
            <span className="block flex-1">
              <Bar w={70} h={3} c={INK_DARK} />
              <Bar w={46} mt={2.4} />
            </span>
          </span>
          <Bar w={34} mt={10} />
          <Bar w={44} mt={3} />
          <Bar w={28} mt={3} />
          <span className="block" style={{ marginTop: "8em" }}>
            <Lines n={7} last={54} />
          </span>
          <svg viewBox="0 0 60 18" style={{ width: "34em", marginTop: "7em" }} className="block" aria-hidden>
            <path
              d="M2 13 C8 2 12 2 12 9 C12 15 16 15 20 7 C23 2 26 4 25 10 C25 14 30 12 34 7 C37 4 40 7 42 9 C46 13 52 9 58 6"
              fill="none"
              stroke="#317bb9"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <Bar w={36} mt={2} c={INK_DARK} />
        </span>
      );
    case "notes":
      return (
        <span style={pad} className="block">
          <Bar w={62} h={3.4} c={INK_HEAD} />
          <Bar w={40} mt={3} />
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="flex" style={{ gap: "4em", marginTop: i ? "6em" : "9em" }}>
              <span
                className="block shrink-0 rounded-[1em] bg-[#cce2f5]"
                style={{ width: "16em", height: "5em" }}
              />
              <span className="block flex-1">
                <Bar w={100 - i * 6} />
                <Bar w={70 - i * 4} mt={3} />
              </span>
            </span>
          ))}
        </span>
      );
    case "report":
      return (
        <span style={pad} className="block">
          <Bar w={58} h={3.6} c={INK_HEAD} />
          <Bar w={38} mt={3} />
          <span
            className="block rounded-[1.4em]"
            style={{ marginTop: "8em", padding: "4em", background: "#f3f4f6" }}
          >
            {[0, 1, 2].map((i) => (
              <span key={i} className="flex justify-between" style={{ marginTop: i ? "3.4em" : 0 }}>
                <Bar w={30} c="#b4b7bf" />
                <Bar w={42 - i * 6} c={INK_DARK} />
              </span>
            ))}
          </span>
          <span className="block" style={{ marginTop: "8em" }}>
            <Lines n={6} last={48} />
          </span>
        </span>
      );
    case "contract":
      return (
        <span style={pad} className="block">
          <span className="flex flex-col items-center">
            <Bar w={64} h={3.4} c={INK_HEAD} />
            <Bar w={40} mt={3} />
          </span>
          <span className="grid grid-cols-2" style={{ gap: "6em", marginTop: "9em" }}>
            <span className="block">
              <Lines n={11} gap={2.8} last={70} />
            </span>
            <span className="block">
              <Lines n={11} gap={2.8} last={40} />
            </span>
          </span>
        </span>
      );
    case "remit":
    case "elig":
      return (
        <span style={pad} className="block">
          <span className="flex items-center justify-between">
            <Bar w={50} h={3.4} c={INK_HEAD} />
            <span
              className="block rounded-[1em]"
              style={{ width: "20em", height: "6em", background: p.look === "remit" ? "#f7c8ca" : "#bde2ce" }}
            />
          </span>
          <Bar w={36} mt={3} />
          <span className="block" style={{ marginTop: "9em" }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span
                key={i}
                className="flex items-center"
                style={{ gap: "4em", padding: "2.6em 0", borderTop: i ? "0.6em solid #eef0f2" : undefined }}
              >
                <Bar w="34%" c={i === 0 ? INK_DARK : INK} />
                <Bar w="22%" c={INK} />
                <Bar
                  w="20%"
                  c={p.look === "remit" && i === 3 ? "#e5484d" : INK_DARK}
                  style={{ marginLeft: "auto" }}
                />
              </span>
            ))}
          </span>
        </span>
      );
    case "fax":
      return (
        <span className="block" style={{ position: "absolute", inset: 0 }}>
          <span
            className="flex items-center"
            style={{ height: "14em", padding: "0 9em", background: INK_HEAD, gap: "3em" }}
          >
            <Bar w={26} h={3.4} c="#ffffff" />
            <Bar w={30} c="#6b6e78" style={{ marginLeft: "auto" }} />
          </span>
          <span className="block" style={{ padding: "8em 9em" }}>
            {["To", "From", "Re"].map((k, i) => (
              <span key={k} className="flex" style={{ gap: "4em", marginTop: i ? "3.6em" : 0 }}>
                <Bar w={16} c={INK_DARK} />
                <Bar w={52 - i * 8} />
              </span>
            ))}
            <span className="block" style={{ marginTop: "9em" }}>
              <Lines n={6} last={40} />
            </span>
          </span>
        </span>
      );
    case "record":
      return (
        <span style={pad} className="block">
          <span className="flex items-center" style={{ gap: "4em" }}>
            <span
              className="block shrink-0 rounded-full bg-[#cce2f5]"
              style={{ width: "14em", height: "14em" }}
            />
            <span className="block flex-1">
              <Bar w={80} h={3.2} c={INK_HEAD} />
              <Bar w={50} mt={2.6} />
            </span>
          </span>
          <span
            className="block rounded-[1.4em]"
            style={{ marginTop: "9em", padding: "4em", background: "#f3f4f6" }}
          >
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="flex justify-between" style={{ marginTop: i ? "3.4em" : 0 }}>
                <Bar w={28} c="#b4b7bf" />
                <Bar w={40 - i * 5} c={INK_DARK} />
              </span>
            ))}
          </span>
          <span
            className="block rounded-[1em] bg-[#cfeb73]"
            style={{ width: "30em", height: "6em", marginTop: "8em" }}
          />
        </span>
      );
  }
}
