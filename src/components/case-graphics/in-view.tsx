"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Plays a case study graphic when it scrolls into view. The server HTML is the finished graphic;
// only once this has mounted (data-armed) do the pieces drop to their start state and wait for
// the viewport (data-in). No JS or reduced motion: the finished graphic, nothing moves.
export function InView({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- arming waits for the browser on purpose
    setArmed(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`cg ${className}`} data-armed={armed ? "" : undefined} data-in={inView ? "" : undefined}>
      {children}
    </div>
  );
}
