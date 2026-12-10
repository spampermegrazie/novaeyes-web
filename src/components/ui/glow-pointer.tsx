"use client";

import { useEffect } from "react";

// One pointer listener for every glow card on the page, however many there are. It writes the
// pointer position to CSS variables on the root (--glow-x, --glow-y in px, --glow-xp as a share of
// the window width) once per frame; .glow-tile in globals.css reads them. Touch is ignored: there is
// no hover to follow, so the glow stays off on phones.

let users = 0;
let stop: (() => void) | null = null;

function start() {
  const root = document.documentElement;
  let frame = 0;
  let x = -9999;
  let y = -9999;
  const write = () => {
    frame = 0;
    root.style.setProperty("--glow-x", x.toFixed(1));
    root.style.setProperty("--glow-y", y.toFixed(1));
    root.style.setProperty("--glow-xp", (x / Math.max(1, window.innerWidth)).toFixed(3));
  };
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(write);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    x = e.clientX;
    y = e.clientY;
    queue();
  };
  const away = () => {
    x = -9999;
    y = -9999;
    queue();
  };
  document.addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", away);
  window.addEventListener("blur", away);
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", away);
    window.removeEventListener("blur", away);
  };
}

/** Keeps the shared pointer listener running while any glow card or page that uses it is mounted. */
export function useGlowPointer() {
  useEffect(() => {
    users += 1;
    if (users === 1) stop = start();
    return () => {
      users -= 1;
      if (users === 0) {
        stop?.();
        stop = null;
      }
    };
  }, []);
}

/** Drop this once in a layout to light every .glow-tile under it. */
export function GlowPointer() {
  useGlowPointer();
  return null;
}
