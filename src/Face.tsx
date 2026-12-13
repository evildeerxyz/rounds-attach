import Avatar from "boring-avatars";

import { FACE_COLORS } from "./brand";

export function Face({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 overflow-hidden"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.28) }}
    >
      <Avatar name={name} colors={FACE_COLORS} variant="beam" size={size} square />
    </span>
  );
}
