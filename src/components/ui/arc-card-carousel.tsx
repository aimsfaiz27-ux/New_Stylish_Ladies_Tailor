"use client";

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Eye } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export type ArcCardItem = {
  src: string;
  alt?: string;
  category?: string;
  /** Shown beside the flat card. */
  title?: string;
  /** Short Roman Urdu description under the title. */
  meta?: string;
};

export type ArcCardCarouselProps = {
  items: ArcCardItem[];
  /** Height of the pinned stage. Must be a definite length. */
  height?: string;
  /** Scroll per card as a fraction of stage height. */
  scrollPerCard?: number;
  /** Degrees of wheel angle between neighbouring cards. */
  step?: number;
  /** Card corner radius in px. */
  radius?: number;
  /** Show category, title and meta beside the flat card. */
  caption?: boolean;
  /** Keep false for inline page sections so user can scroll past freely. */
  loop?: boolean;
  onIndexChange?: (index: number) => void;
  onCardClick?: (index: number) => void;
  onBookCard?: (index: number) => void;
  ariaLabel?: string;
  className?: string;
};

export function offsetOf(i: number, pos: number, n: number): number {
  if (n <= 0) return 0;
  const d = (((i - pos) % n) + n) % n;
  return d >= n / 2 ? d - n : d;
}

export function ringSize(len: number): number {
  return len > 0 ? Math.ceil(10 / len) * len : 0;
}

export function wrapIndex(i: number, n: number): number {
  if (n <= 0) return 0;
  return ((Math.round(i) % n) + n) % n;
}

export function geometry(w: number, h: number) {
  const u = Math.min(h, w / 0.47);
  const cardW = 0.27 * u;
  return {
    cardW,
    cardH: cardW * 1.18,
    radius: 0.72 * u,
    hubX: 0.275 * u - 0.72 * u,
    hubY: 0.48 * h,
  };
}

export function place(
  d: number,
  stepDeg: number,
  g: { radius: number; hubX: number; hubY: number }
) {
  const deg = -d * stepDeg;
  const a = (deg * Math.PI) / 180;
  return {
    x: g.hubX + g.radius * Math.cos(a),
    y: g.hubY + g.radius * Math.sin(a),
    rot: deg,
  };
}

export function spans(count: number, loop: boolean): number {
  return Math.max(0, loop ? count : count - 1);
}

export function positionAt(progress: number, laps: number, steps: number): number {
  return (progress + laps) * steps;
}

export function scrollFor(
  i: number,
  steps: number,
  start: number,
  end: number
): number {
  return steps > 0 ? start + (i / steps) * (end - start) : start;
}

const CSS =
  ".acc-track{position:relative;background:#FAF7F2}" +
  ".acc-stage{position:sticky;top:0;overflow:hidden;background:#FAF7F2}" +
  ".acc-card{position:absolute;left:0;top:0;overflow:hidden;will-change:transform;cursor:pointer;" +
  "box-shadow:0 2px 4px rgba(36,17,20,.06),0 14px 32px -10px rgba(74,28,36,.16);background:#F3EDE3;border:1px solid rgba(74,28,36,.14)}" +
  ".acc-card>img{display:block;width:100%;height:100%;max-width:none;object-fit:contain;padding:10px;pointer-events:none}" +
  ".acc-card:focus-visible{outline:2px solid #4A1C24;outline-offset:3px}" +
  ".acc-cap{position:absolute;right:5vw;transform:translateY(-50%);color:#241114;max-width:520px}" +
  ".acc-cat{display:inline-block;padding:4px 12px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#4A1C24;background:#F3EDE3;border:1px solid rgba(74,28,36,.18);margin:0 0 14px}" +
  ".acc-title{margin:0;font-family:'Instrument Serif',Georgia,serif;font-size:clamp(32px,4.5vw,60px);line-height:1.02;letter-spacing:-.02em;font-weight:400;color:#4A1C24}" +
  ".acc-meta{margin:14px 0 0;font-size:15px;line-height:1.6;color:#5F4649}" +
  ".acc-cap[data-narrow]{left:0 !important;right:0;top:auto !important;bottom:0;transform:none;max-width:none;padding:48px 20px 24px;" +
  "background:linear-gradient(to top,#FAF7F2 calc(100% - 48px),transparent)}" +
  ".acc-cap[data-narrow] .acc-cat{margin-bottom:8px}" +
  ".acc-cap[data-narrow] .acc-title{font-size:28px}" +
  ".acc-cap[data-narrow] .acc-meta{margin-top:8px;font-size:13px}" +
  ".acc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}";

export default function ArcCardCarousel({
  items,
  height = "92svh",
  scrollPerCard = 0.42,
  step = 15,
  radius = 14,
  caption = true,
  loop = false,
  onIndexChange,
  onCardClick,
  onBookCard,
  ariaLabel = "Design wheel showcase",
  className = "",
}: ArcCardCarouselProps) {
  const count = items.length;
  const n = ringSize(count);
  const cards = React.useMemo(
    () => Array.from({ length: n }, (_, i) => items[i % count]),
    [items, n, count]
  );

  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const capRef = React.useRef<HTMLDivElement | null>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const pos = React.useRef({ v: 0 });
  const st = React.useRef<ScrollTrigger | null>(null);
  const geo = React.useRef(geometry(1, 1));
  const [index, setIndex] = React.useState(0);
  const [narrow, setNarrow] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);

  const onIndexRef = React.useRef(onIndexChange);
  onIndexRef.current = onIndexChange;
  const showCaption = caption && items.some((it) => it.title);

  const placeCaption = React.useCallback(() => {
    const cap = capRef.current;
    const el = stageRef.current;
    if (!cap || !el) return;
    const g = geo.current;
    cap.style.top = g.hubY + "px";
    cap.style.left =
      g.hubX + g.radius + g.cardW / 2 + Math.max(28, 0.06 * el.clientHeight) + "px";
  }, []);

  const render = React.useCallback(() => {
    const g = geo.current;
    const p = pos.current.v;
    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const d = offsetOf(i, p, n);
      const c = place(d, step, g);
      el.style.transform =
        "translate3d(" +
        (c.x - g.cardW / 2).toFixed(2) +
        "px," +
        (c.y - g.cardH / 2).toFixed(2) +
        "px,0) rotate(" +
        c.rot.toFixed(3) +
        "deg)";
      el.style.zIndex = String(Math.round((n - Math.abs(d)) * 10));
    }
    const now = wrapIndex(p, count);
    setIndex((prev) => (prev === now ? prev : now));
  }, [n, count, step]);

  React.useEffect(() => {
    onIndexRef.current?.(index);
  }, [index]);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const g = geometry(el.clientWidth, el.clientHeight);
      geo.current = g;
      for (const c of cardRefs.current) {
        if (!c) continue;
        c.style.width = g.cardW + "px";
        c.style.height = g.cardH + "px";
      }
      placeCaption();
      setNarrow(el.clientWidth < 0.9 * el.clientHeight || el.clientWidth < 720);
      render();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [render, placeCaption]);

  React.useLayoutEffect(placeCaption, [showCaption, placeCaption]);

  const steps = spans(count, loop);
  React.useEffect(() => {
    const track = trackRef.current;
    if (!track || count < 2) return;
    let laps = 0;
    let target = 0;

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      snap: reduced
        ? undefined
        : {
            snapTo: 1 / steps,
            duration: { min: 0.4, max: 1.0 },
            delay: 0.08,
            ease: "power2.inOut",
          },
      onUpdate: (self) => {
        if (loop && self.progress >= 1 && self.direction > 0) {
          laps += 1;
          self.scroll(self.start + 1);
          return;
        }
        target = positionAt(self.progress, laps, steps);
      },
    });

    target = positionAt(trigger.progress, 0, steps);
    pos.current.v = target;

    const tick = (_t: number, dt: number) => {
      const p = pos.current.v;
      const next = reduced ? target : p + (target - p) * (1 - Math.exp(-dt / 100));
      if (Math.abs(next - p) < 1e-4 && next === target) return;
      pos.current.v = Math.abs(target - next) < 1e-4 ? target : next;
      render();
    };

    gsap.ticker.add(tick);
    st.current = trigger;
    render();
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      trigger.kill();
      st.current = null;
    };
  }, [count, steps, loop, reduced, render]);

  React.useEffect(() => {
    const cap = capRef.current;
    if (!cap || reduced) return;
    const tw = gsap.fromTo(
      cap.querySelectorAll(".acc-cat,.acc-title,.acc-meta"),
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: "power2.out", stagger: 0.04 }
    );
    return () => {
      tw.kill();
    };
  }, [index, reduced]);

  const handleCardPress = (i: number) => {
    const itemIndex = i % count;
    const distFromCenter = Math.abs(offsetOf(i, pos.current.v, n));
    if (distFromCenter < 0.42 || !st.current) {
      onCardClick?.(itemIndex);
      return;
    }
    const s = st.current;
    window.scrollTo({
      top: scrollFor(itemIndex, steps, s.start, s.end),
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const current = items[index];

  return (
    <div
      ref={trackRef}
      className={"acc-track " + className}
      style={{
        height: "calc(" + height + " * " + (1 + steps * scrollPerCard) + ")",
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      <style>{CSS}</style>
      <div ref={stageRef} className="acc-stage" style={{ height }}>
        {cards.map((it, i) => (
          <div
            key={`${it.title ?? "item"}-${i}`}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className="acc-card"
            style={{ borderRadius: radius }}
            role="button"
            tabIndex={i < count ? 0 : -1}
            aria-roledescription="slide"
            aria-label={`${it.title ?? it.alt ?? "Suit"} ${(i % count) + 1} of ${count}`}
            onClick={() => handleCardPress(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCardPress(i);
              }
            }}
          >
            <img
              src={it.src}
              alt={it.alt ?? it.title ?? ""}
              draggable={false}
              decoding="async"
            />
          </div>
        ))}

        {showCaption && current && (
          <div
            ref={capRef}
            className="acc-cap"
            data-narrow={narrow ? "" : undefined}
            style={{ zIndex: n * 20 }}
          >
            {current.category && <p className="acc-cat">{current.category}</p>}
            {current.title && <h3 className="acc-title">{current.title}</h3>}
            {current.meta && <p className="acc-meta">{current.meta}</p>}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {onCardClick && (
                <button
                  type="button"
                  onClick={() => onCardClick(index)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#4A1C24] px-5 py-2.5 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F] sm:text-sm"
                >
                  <Eye className="h-4 w-4" />
                  Card Kholein
                </button>
              )}
              {onBookCard && (
                <button
                  type="button"
                  onClick={() => onBookCard(index)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F3EDE3] px-5 py-2.5 text-xs font-medium text-[#4A1C24] ring-1 ring-[#4A1C24]/20 transition-colors hover:bg-[#EAE1D4] sm:text-sm"
                >
                  Order Karein
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}

        <p className="acc-sr" aria-live="polite">
          {count ? `${index + 1} of ${count} ${current?.title ?? ""}` : ""}
        </p>
      </div>
    </div>
  );
}
