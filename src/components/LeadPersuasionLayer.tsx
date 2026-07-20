import { useEffect, useMemo, useRef, useState } from "react";
import { Users, Clock, Zap, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PERSUASION_COPY, endOfDayCountdown, nearbyDemand, responseSlotsLeft } from "@/lib/persuasionCopy";

interface Props {
  productId: string;
  avgResponseHours?: number;
  submitted: boolean;
  onCta: () => void;
}

const SESSION_KEY_PREFIX = "bt_persuasion_shown_";

/**
 * Session-gated persuasion overlay for the product detail page.
 * - Social proof toast (auto-hide 8s) at ~10s
 * - Sticky "get instant quote" pulse bar after user scrolls past 50% of viewport
 * - 20s inactivity nudge (once per product per session)
 * All disappear the moment the visitor submits an enquiry.
 */
export function LeadPersuasionLayer({ productId, avgResponseHours, submitted, onCta }: Props) {
  const demand = useMemo(() => nearbyDemand(productId), [productId]);
  const slots = useMemo(() => responseSlotsLeft(productId), [productId]);
  const [showToast, setShowToast] = useState(false);
  const [showSticky, setShowSticky] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [countdown, setCountdown] = useState(endOfDayCountdown());
  const idleTimer = useRef<number | undefined>(undefined);
  const sessionKey = `${SESSION_KEY_PREFIX}${productId}`;

  // Refresh the countdown every minute
  useEffect(() => {
    const t = window.setInterval(() => setCountdown(endOfDayCountdown()), 60_000);
    return () => window.clearInterval(t);
  }, []);

  // Social proof toast — 10s after mount, once per product/session
  useEffect(() => {
    if (submitted) return;
    try {
      if (sessionStorage.getItem(`${sessionKey}_toast`)) return;
    } catch {}
    const t = window.setTimeout(() => {
      setShowToast(true);
      try { sessionStorage.setItem(`${sessionKey}_toast`, "1"); } catch {}
      window.setTimeout(() => setShowToast(false), 8000);
    }, 10_000);
    return () => window.clearTimeout(t);
  }, [productId, submitted, sessionKey]);

  // Sticky pulse bar on scroll depth
  useEffect(() => {
    if (submitted) return;
    const onScroll = () => {
      const scrolled = window.scrollY / Math.max(window.innerHeight, 1);
      if (scrolled > 0.5) {
        setShowSticky(true);
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [submitted]);

  // Inactivity nudge (20s, once)
  useEffect(() => {
    if (submitted) return;
    try {
      if (sessionStorage.getItem(`${sessionKey}_nudge`)) return;
    } catch {}
    const arm = () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => {
        setShowNudge(true);
        try { sessionStorage.setItem(`${sessionKey}_nudge`, "1"); } catch {}
      }, 20_000);
    };
    arm();
    const reset = () => arm();
    window.addEventListener("scroll", reset, { passive: true });
    window.addEventListener("pointerdown", reset);
    window.addEventListener("keydown", reset);
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
      window.removeEventListener("scroll", reset);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("keydown", reset);
    };
  }, [productId, submitted, sessionKey]);

  if (submitted) return null;

  return (
    <>
      {/* Social-proof toast — bottom-left */}
      {showToast && (
        <div className="fixed bottom-24 left-3 z-50 max-w-xs animate-in slide-in-from-left-4 fade-in md:bottom-6">
          <div className="flex items-start gap-3 rounded-2xl border bg-card/95 p-3 pr-8 shadow-2xl backdrop-blur">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
              <Users className="h-4 w-4" />
            </div>
            <div className="text-xs leading-5">
              <p className="font-semibold text-foreground">{PERSUASION_COPY.socialProof(demand.city, demand.count)}</p>
              <p className="text-muted-foreground">{PERSUASION_COPY.fastReply(avgResponseHours)}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowToast(false)}
              aria-label="Dismiss"
              className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground hover:bg-muted"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* Scarcity ribbon — always visible, non-blocking, tucked below the price card via portal-less inline placement handled by consumer if needed */}
      <div className="fixed right-3 top-24 z-40 hidden max-w-[220px] md:block">
        <div className="rounded-xl border border-warning/40 bg-warning/10 p-2.5 text-xs shadow-md">
          <div className="mb-1 flex items-center gap-1.5 font-semibold text-warning-foreground">
            <Clock className="h-3.5 w-3.5" /> {PERSUASION_COPY.slotScarcity(slots.left, slots.variant)}
          </div>
          <p className="text-muted-foreground">{PERSUASION_COPY.priceValid(countdown)}</p>
        </div>
      </div>

      {/* Sticky pulse CTA — desktop only (mobile already has its own sticky bar) */}
      {showSticky && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-40 hidden -translate-x-1/2 animate-in slide-in-from-bottom-4 md:block">
          <button
            type="button"
            onClick={onCta}
            className="pointer-events-auto group relative flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground shadow-2xl transition hover:scale-[1.02]"
          >
            <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-accent/40" />
            <Zap className="h-4 w-4" />
            {PERSUASION_COPY.microNudge}
          </button>
        </div>
      )}

      {/* Inactivity nudge — bottom-center card, easy to dismiss */}
      {showNudge && (
        <div className="fixed inset-x-3 bottom-24 z-50 mx-auto max-w-md animate-in slide-in-from-bottom-4 md:bottom-24">
          <div className="rounded-2xl border bg-card p-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">{PERSUASION_COPY.inactivity}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Compare quotes from verified suppliers in one place.</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" className="gradient-accent" onClick={() => { setShowNudge(false); onCta(); }}>
                    Get Best Quote
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowNudge(false)}>Not now</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
