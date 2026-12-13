import type { Icon, IconWeight } from "@phosphor-icons/react";
import type { CSSProperties } from "react";

export function Ic({
  icon: C,
  size = 16,
  weight = "bold",
  className,
  style,
  color,
}: {
  icon: Icon;
  size?: number;
  weight?: IconWeight;
  className?: string;
  style?: CSSProperties;
  color?: string;
}) {
  return (
    <C
      size={size}
      weight={weight}
      className={className}
      style={style}
      color={color ?? "currentColor"}
      aria-hidden
    />
  );
}
