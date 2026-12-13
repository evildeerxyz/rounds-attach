import { useId } from "react";
import type { Conn } from "./sources";
export const FACE_COLORS = ["#00686c", "#32c2b9", "#edecb3", "#fad928", "#ff9915"];

const MARK =
  "M43.7399 109.662C42.5816 109.463 40.2421 108.614 38.5372 107.777C32.9294 105.025 28.8047 99.6195 27.4515 93.2433C26.7443 89.9061 26.9239 84.3746 27.8528 80.9878L28.4339 78.8662L26.0332 76.4005C20.3374 70.5557 17.3825 64.1335 17.3672 57.5547C17.3519 49.852 21.7862 42.6501 28.7932 39.0033C31.989 37.3404 36.7597 35.9069 39.1183 35.8992C41.3622 35.8878 42.0617 35.5361 42.7651 34.0567C44.9402 29.481 49.3172 24.2592 53.2087 21.6024C59.3364 17.4128 66.4963 16.7438 73.1784 19.7331C77.7809 21.7935 82.7083 26.9695 85.3383 32.5162C86.7412 35.4749 86.7489 35.4864 88.4653 35.7081C98.3239 36.9963 104.823 41.121 108.488 48.4147C111.562 54.5272 111.218 61.9317 107.544 68.7437C105.836 71.9127 102.514 76.1941 100.644 77.6353L99.4593 78.5451L100.079 81.5382C100.847 85.2615 100.874 91.5919 100.128 94.3862C98.6374 99.9979 94.4095 105.304 89.528 107.693C82.563 111.107 75.1356 110.675 67.1462 106.393L63.9848 104.7L61.221 106.21C55.5214 109.325 49.1261 110.591 43.7399 109.662ZM80.3344 72.0465C82.4942 65.5403 84.1342 60.1083 83.9736 59.9745C82.9874 59.1411 64.4015 46.2243 64.1912 46.2243C63.5146 46.2243 43.7131 60.1312 43.8546 60.5097C44.0151 60.9416 50.3187 80.4832 51.0565 82.8303L51.4464 84.0803L63.9275 83.9771L76.4047 83.8777L80.3344 72.0465Z";

export function AppTile({ size = 36 }: { size?: number }) {
  const u = size / 100;
  const id = useId().replace(/:/g, "");
  const r = Math.round(size * 0.28);
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: r,
        background: "linear-gradient(150deg, #8cc7f3 0%, #64a7df 38%, #559fdc 62%, #317bb9 100%)",
        boxShadow: `inset 0 ${Math.max(1, 1.4 * u)}px 0 rgb(255 255 255 / 0.55), 0 ${1.5 * u}px ${3 * u}px rgb(18 68 130 / 0.3), 0 ${10 * u}px ${22 * u}px ${-8 * u}px rgb(18 68 130 / 0.55)`,
      }}
    >
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(110% 80% at 18% 0%, rgb(255 255 255 / 0.5) 0%, rgb(255 255 255 / 0) 58%)",
        }}
      />
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 60% at 100% 100%, rgb(207 235 115 / 0.55) 0%, rgb(207 235 115 / 0) 70%)",
          mixBlendMode: "screen",
        }}
      />
      <svg
        width={Math.round(size * 0.8)}
        height={Math.round(size * 0.8)}
        viewBox="0 0 128 128"
        fill="none"
        aria-hidden
        className="relative"
        style={{ filter: `drop-shadow(0 ${2.2 * u}px ${2.4 * u}px rgb(18 68 130 / 0.45))` }}
      >
        <defs>
          <linearGradient id={`mark-${id}`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#dcebf9" />
          </linearGradient>
        </defs>
        <path fillRule="evenodd" clipRule="evenodd" fill={`url(#mark-${id})`} d={MARK} />
        {/* a lit top edge on the mark */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d={MARK}
          fill="none"
          stroke="rgb(255 255 255 / 0.9)"
          strokeWidth="1.5"
          style={{ clipPath: "inset(0 0 55% 0)" }}
        />
      </svg>
      <span
        className="pointer-events-none absolute inset-0"
        style={{ borderRadius: r, border: `${Math.max(1, 3.5 * u)}px solid rgb(255 255 255 / 0.2)` }}
      />
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: r,
          boxShadow: `inset 0 ${-3 * u}px ${6 * u}px rgb(255 255 255 / 0.28), inset 0 0 0 ${Math.max(0.5, 0.8 * u)}px rgb(18 68 130 / 0.25)`,
        }}
      />

      <span
        className="pointer-events-none absolute"
        style={{
          inset: Math.max(1.5, 5.5 * u),
          borderRadius: Math.max(2, r - Math.max(1.5, 5.5 * u)),
          border: `${Math.max(1, u)}px dashed rgb(255 255 255 / 0.5)`,
        }}
      />
    </span>
  );
}
export function ConnLogo({
  c,
  size = 20,
  radius,
  pad,
}: {
  c: Conn;
  size?: number;
  /** when it sits inside a rounded row, the row's corner minus the inset */ radius?: number;
  /** room around the logo, when it should sit smaller in its tile */ pad?: number;
}) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.06)]"
      style={{
        width: size,
        height: size,
        borderRadius: radius ?? Math.round(size * 0.26),
        padding: c.fill ? 0 : (pad ?? Math.round(size * 0.1)),
      }}
    >
      <img src={c.logo} alt="" width={size} height={size} className="size-full object-contain" />
    </span>
  );
}
