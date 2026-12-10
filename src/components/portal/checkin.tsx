"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { sendFeedback } from "@/app/app/client/actions";
import { BTN, BTN_PRIMARY, INPUT } from "@/components/dashboard/styles";

// A short check-in, once per browser session: how likely they are to recommend NovaEyes (1 to 10),
// then one follow-up. Happy clients see the referral bonus; everyone else gets one open question,
// which goes straight to their account manager. The score is kept even if they close early.

const WHATSAPP_NUMBER = "393382288122";
const WHATSAPP_DISPLAY = "+39 338 228 8122";
const SEEN = "ne_checkin";

export function CheckIn() {
  const ref = useRef<HTMLDialogElement>(null);
  const [score, setScore] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    try {
      if (!sessionStorage.getItem(SEEN)) {
        sessionStorage.setItem(SEEN, "1");
        t = setTimeout(() => ref.current?.showModal(), 1400);
      }
    } catch {
      // Private mode without storage: skip the check-in.
    }
    return () => clearTimeout(t);
  }, []);

  const finish = (referral: boolean, text: string | null) => {
    if (score === null || sent) return;
    setSent(true);
    start(async () => {
      await sendFeedback(score, text, referral);
    });
  };
  const close = () => {
    if (score !== null && !sent) finish(false, comment.trim() || null);
    ref.current?.close();
  };

  const promoter = score !== null && score >= 9;

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className="m-auto w-[min(30rem,calc(100vw-2rem))] max-w-none rounded-[1.75rem] bg-[#17171e] p-0 text-fg ring-1 ring-white/[0.08] shadow-[0_30px_80px_rgb(0_0_0/0.6)] backdrop:bg-black/60 backdrop:backdrop-blur-md"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <p className="font-display text-[13px] font-semibold text-muted">Quick check-in</p>
          <button type="button" onClick={close} aria-label="Close" className="-mt-1 -mr-1 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.07] text-muted transition-colors hover:text-fg">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>

        {done ? (
          <div className="mt-3">
            <h2 className="text-[1.5rem] tracking-[-0.02em]">Thank you.</h2>
            <p className="mt-2 text-[15px] text-muted">Your account manager reads every answer.</p>
            <div className="mt-6 flex justify-end">
              <button type="button" className={BTN_PRIMARY} onClick={() => ref.current?.close()}>
                Close
              </button>
            </div>
          </div>
        ) : score === null ? (
          <div className="mt-3">
            <h2 className="text-[1.5rem] tracking-[-0.02em]">How likely are you to recommend NovaEyes?</h2>
            <div className="mt-6 grid grid-cols-5 gap-2 sm:grid-cols-10">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setScore(n)}
                  className="h-11 rounded-xl bg-white/[0.06] font-display text-[15px] font-semibold tabular-nums transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[12px] text-muted">
              <span>Not likely</span>
              <span>Very likely</span>
            </div>
          </div>
        ) : promoter ? (
          <div className="mt-3">
            <h2 className="text-[1.5rem] tracking-[-0.02em]">Glad to hear it. Know someone who should clip?</h2>
            <div className="mt-5 rounded-2xl bg-accent/10 p-5 text-center ring-1 ring-inset ring-accent/25">
              <p className="font-display text-[13px] font-semibold text-[#7cb3ff]">Referral bonus</p>
              <p className="mt-1 font-display text-[3rem] leading-none font-bold tracking-[-0.04em] text-[#7cb3ff]">25%</p>
              <p className="mt-2 text-[14px]">for putting in a good word</p>
            </div>
            <p className="mt-4 text-[14px] text-muted">
              Start a WhatsApp group with them and add <span className="text-fg">{WHATSAPP_DISPLAY}</span>. We take it from there.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className={BTN}
                onClick={() => {
                  finish(false, null);
                  setDone(true);
                }}
              >
                Maybe later
              </button>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi, I'd like to introduce someone to NovaEyes.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className={BTN_PRIMARY}
                onClick={() => {
                  finish(true, null);
                  setDone(true);
                }}
              >
                Open WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <form
            className="mt-3"
            onSubmit={(e) => {
              e.preventDefault();
              finish(false, comment.trim() || null);
              setDone(true);
            }}
          >
            <h2 className="text-[1.5rem] tracking-[-0.02em]">{score >= 7 ? "What would make this a 10 for you?" : "What are we getting wrong?"}</h2>
            <p className="mt-2 text-[14px] text-muted">{score >= 7 ? "Tell us the one thing to improve and we will act on it." : "Be blunt. Your account manager reads every answer and follows up directly."}</p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Views, clip quality, communication, reporting"
              className={`${INPUT} mt-4 resize-y`}
            />
            <div className="mt-6 flex justify-end">
              <button type="submit" disabled={pending} className={BTN_PRIMARY}>
                Send
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
