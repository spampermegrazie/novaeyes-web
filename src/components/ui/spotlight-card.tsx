"use client";

import type { CSSProperties, ReactNode } from "react";
import { useGlowPointer } from "./glow-pointer";

/**
 * GlowCard: a card whose edge lights up where the pointer is, with a soft spotlight inside it.
 *
 * Adapted for NovaEyes from the spotlight card component. The look lives in one class, .glow-tile in
 * globals.css, so the dashboard's tiles and this card share it, and one shared pointer listener
 * (glow-pointer.tsx) drives every card on the page instead of one listener per card. Blue stays in
 * the brand's blue range instead of shifting across the spectrum; the other colours keep the
 * original ranges. The glow is off on touch screens, where there is no pointer to follow.
 */

type GlowColor = "blue" | "purple" | "green" | "red" | "orange";

const glowColorMap: Record<GlowColor, { base: number; spread: number }> = {
  blue: { base: 217, spread: 30 },
  purple: { base: 280, spread: 300 },
  green: { base: 120, spread: 200 },
  red: { base: 0, spread: 200 },
  orange: { base: 30, spread: 200 },
};

const sizeMap = {
  sm: "w-48 h-64",
  md: "w-64 h-80",
  lg: "w-80 h-96",
};

export interface GlowCardProps {
  children?: ReactNode;
  className?: string;
  glowColor?: GlowColor;
  size?: "sm" | "md" | "lg";
  width?: string | number;
  height?: string | number;
  /** When true, ignores size and uses width, height or className instead. */
  customSize?: boolean;
}

export function GlowCard({ children, className = "", glowColor = "blue", size = "md", width, height, customSize = false }: GlowCardProps) {
  useGlowPointer();
  const { base, spread } = glowColorMap[glowColor];
  const style = {
    "--glow-base": base,
    "--glow-spread": spread,
    ...(width !== undefined && { width: typeof width === "number" ? `${width}px` : width }),
    ...(height !== undefined && { height: typeof height === "number" ? `${height}px` : height }),
  } as CSSProperties;

  return (
    <div
      style={style}
      className={`glow-tile grid grid-rows-[1fr_auto] gap-4 rounded-[1.75rem] bg-white/[0.035] p-4 ring-1 ring-white/[0.05] ring-inset ${
        customSize ? "" : `${sizeMap[size]} aspect-[3/4]`
      } ${className}`}
    >
      {children}
    </div>
  );
}
