"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type FanMark = "halo" | "prism" | "stack" | "spark" | "orbit" | "wave";

export type FanPortrait = {
  skin: string;
  hair: string;
  top: string;
  bg: string;
  glow?: string;
  style?: "long" | "short" | "bun" | "curly" | "bob";
  outfit?: "blazer" | "hoodie" | "tee";
  beard?: boolean;
};

export type FanItem = {
  id: string;
  /** Handwritten note shown next to the card when in the front slots. */
  note: string;
  /** Accessible label defaults to note. */
  label?: string;
  /** Photo URL. */
  image?: string;
  /** Built-in illustrated portrait. */
  portrait?: FanPortrait;
  /** Custom React card body. */
  content?: React.ReactNode;
};

export type CardFanProps = {
  items: FanItem[];
  initialIndex?: number;
  autoplay?: boolean;
  interval?: number;
  showDots?: boolean;
  onChange?: (index: number, item: FanItem) => void;
  className?: string;
  style?: React.CSSProperties;
};

/* Hand-drawn arrows pointing at the three front cards */
const ARROWS = {
  down: "M10 6 C 2 22, 30 22, 26 10 C 22 0, 8 16, 22 34 C 28 42, 38 46, 46 48",
  side: "M6 8 C 18 2, 34 6, 30 18 C 26 28, 12 22, 20 14 C 30 6, 46 20, 52 46",
  up: "M24 50 C 30 40, 40 38, 36 30 C 32 24, 22 30, 28 22 C 34 12, 30 8, 26 4",
};

function tip(d: string) {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const x = n[n.length - 2];
  const y = n[n.length - 1];
  const cx = n[n.length - 4];
  const cy = n[n.length - 3];
  const a = (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
  return `translate(${x} ${y}) rotate(${a + 45})`;
}

function Note({
  text,
  place,
  drawKey,
  sc,
}: {
  text: string;
  place: number;
  drawKey: string;
  sc: string;
}) {
  const common =
    "pointer-events-none absolute z-10 flex select-none items-center whitespace-nowrap";
  const font: React.CSSProperties = {
    fontFamily: '"Caveat", "Segoe Print", "Bradley Hand", cursive',
    color: "var(--ink)",
  };
  const arrow = (d: string, flip: boolean, rot: number, delay: number) => (
    <svg
      width="58"
      height="52"
      viewBox="0 0 64 56"
      className="shrink-0 overflow-visible"
      style={{
        transform: `${flip ? "scaleX(-1) " : ""}rotate(${rot}deg)`,
      }}
      aria-hidden="true"
    >
      <path
        key={drawKey}
        d={d}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        style={{
          strokeDasharray: 1,
          strokeDashoffset: 1,
          animation: `${sc}-draw .7s ${delay}s cubic-bezier(.6,.1,.3,1) forwards`,
        }}
      />
      <path
        key={drawKey + "h"}
        d="M0 0 l-7 -4 M0 0 l-3 -7"
        transform={tip(d)}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.7"
        strokeLinecap="round"
        style={{
          opacity: 0,
          animation: `${sc}-fade .2s ${delay + 0.62}s forwards`,
        }}
      />
    </svg>
  );

  const label = (delay: number) => (
    <span
      key={drawKey + "t"}
      className="text-[22px] font-semibold leading-none sm:text-[26px]"
      style={{
        ...font,
        opacity: 0,
        animation: `${sc}-ink .55s ${delay}s cubic-bezier(.2,.8,.2,1) forwards`,
      }}
    >
      {text}
    </span>
  );

  if (place === 0) {
    return (
      <div
        className={cn(common, "left-1/2 top-full -translate-x-1/2 flex-col")}
        style={{ marginTop: 2 }}
        data-note
      >
        <div style={{ marginLeft: 46 }}>{arrow(ARROWS.up, false, 0, 0.05)}</div>
        <div className="-mt-1">{label(0.45)}</div>
      </div>
    );
  }

  const left = place < 0;
  return (
    <div
      className={cn(common, "bottom-full flex-col")}
      style={
        left
          ? { left: "-4%", marginBottom: 2, alignItems: "flex-start" }
          : { right: "-4%", marginBottom: 2, alignItems: "flex-end" }
      }
      data-note
    >
      <div style={left ? { marginLeft: -10 } : { marginRight: -10 }}>
        {label(0.1)}
      </div>
      <div style={left ? { marginLeft: 36 } : { marginRight: 36 }}>
        {arrow(ARROWS.side, !left, left ? 4 : -4, 0.35)}
      </div>
    </div>
  );
}

export function CardFan({
  items,
  initialIndex,
  autoplay = true,
  interval = 3400,
  showDots = true,
  onChange,
  className,
  style,
}: CardFanProps) {
  const sc = "cf" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const n = items.length;
  const start = initialIndex ?? Math.floor(n / 2);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = React.useState(start);
  const [W, setW] = React.useState(960);
  const [drawGen, setDrawGen] = React.useState(0);
  const sim = React.useRef({
    pos: start,
    vel: 0,
    target: start,
    dragging: false,
    lastX: 0,
    lastT: 0,
    dragV: 0,
    moved: 0,
    hover: false,
    settled: true,
  });
  const activeRef = React.useRef(start);

  const narrow = W < 640;
  const cardW = Math.round(
    narrow
      ? Math.max(235, Math.min(285, W * 0.72))
      : Math.max(245, Math.min(305, W * 0.27))
  );
  const cardH = Math.round(cardW * 1.15);
  const topPad = narrow ? 66 : 84;
  const stageH = topPad + cardH + 130;

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    setW(el.getBoundingClientRect().width || 960);
    const ro = new ResizeObserver(() => setW(el.getBoundingClientRect().width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const wrap = React.useCallback(
    (o: number) => {
      let x = ((o % n) + n) % n;
      if (x > n / 2) x -= n;
      return x;
    },
    [n]
  );

  const layout = React.useCallback(
    (o: number) => {
      const a = Math.abs(o);
      const s = Math.sign(o);
      const k1 = cardW * (narrow ? 0.92 : 1.0);
      const k2 = cardW * (narrow ? 0.5 : 0.65);
      const x = s * (a <= 1 ? a * k1 : k1 + (a - 1) * k2);
      const y = Math.pow(a, 1.35) * cardW * 0.065;
      const rot = s * Math.min(a, 2.4) * 7.2;
      const scale = 1 - Math.min(a, 3) * 0.085;
      const blur = Math.max(0, a - 1.08) * 2.5;
      const gray = Math.max(0, Math.min(1, (a - 1.1) * 0.85));
      const op = a > 2.4 ? Math.max(0, 1 - (a - 2.4) * 1.5) : 1;
      return {
        x,
        y,
        rot,
        scale,
        blur,
        gray,
        op,
        z: 100 - Math.round(a * 10),
      };
    },
    [cardW, narrow]
  );

  React.useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (t: number) => {
      raf = requestAnimationFrame(step);
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      const s = sim.current;
      if (!s.dragging) {
        let d = s.target - s.pos;
        const f = 190 * d - 24 * s.vel;
        s.vel += f * dt;
        s.pos += s.vel * dt;
        d = s.target - s.pos;
        if (Math.abs(d) < 0.0005 && Math.abs(s.vel) < 0.002) {
          s.pos = s.target;
          s.vel = 0;
        }
      }
      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const o = wrap(i - s.pos);
        const L = layout(o);
        el.style.transform = `translate(-50%,-50%) translate3d(${L.x.toFixed(
          2
        )}px,${L.y.toFixed(2)}px,0) rotate(${L.rot.toFixed(
          3
        )}deg) scale(${L.scale.toFixed(4)})`;
        el.style.zIndex = String(L.z);
        el.style.opacity = L.op.toFixed(3);
        const inner = el.firstElementChild as HTMLElement | null;
        if (inner) {
          inner.style.filter =
            L.blur > 0.05 || L.gray > 0.02
              ? `blur(${L.blur.toFixed(2)}px) grayscale(${L.gray.toFixed(
                  2
                )}) brightness(${(1 - L.gray * 0.06).toFixed(3)})`
              : "none";
        }
        const note = el.querySelector("[data-note]") as HTMLElement | null;
        if (note) {
          const slot = Math.round(wrap(i - s.target));
          note.style.opacity = Math.max(0, 1 - Math.abs(o - slot) * 3).toFixed(
            3
          );
          (note.style as unknown as Record<string, string>).rotate = `${(
            -L.rot * 0.55
          ).toFixed(2)}deg`;
        }
        el.style.pointerEvents = L.op < 0.2 ? "none" : "auto";
      }
      const r = ((Math.round(s.pos) % n) + n) % n;
      if (r !== activeRef.current && Math.abs(s.pos - Math.round(s.pos)) < 0.25) {
        activeRef.current = r;
        setActive(r);
      }
      const settled = Math.abs(s.pos - s.target) < 0.02 && !s.dragging;
      if (settled !== s.settled) {
        s.settled = settled;
        if (settled) setDrawGen((g) => g + 1);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [n, layout, wrap]);

  React.useEffect(() => {
    onChange?.(active, items[active]);
  }, [active, items, onChange]);

  const go = React.useCallback((delta: number) => {
    const s = sim.current;
    s.target = Math.round(s.target) + delta;
  }, []);

  const goTo = (i: number) => {
    const s = sim.current;
    const cur = ((Math.round(s.target) % n) + n) % n;
    s.target = Math.round(s.target) + wrap(i - cur);
  };

  React.useEffect(() => {
    if (!autoplay) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let vis = true;
    const io = new IntersectionObserver((es) => (vis = es[0].isIntersecting));
    if (stageRef.current) io.observe(stageRef.current);
    const t = setInterval(() => {
      const s = sim.current;
      if (vis && !s.hover && !s.dragging && !document.hidden) go(1);
    }, interval);
    return () => {
      clearInterval(t);
      io.disconnect();
    };
  }, [autoplay, interval, go]);

  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const s = sim.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.lastT = performance.now();
    s.dragV = 0;
    s.moved = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onMove = (e: React.PointerEvent) => {
    const s = sim.current;
    if (!s.dragging) return;
    const now = performance.now();
    const dx = e.clientX - s.lastX;
    const k = 1 / (cardW * 0.97);
    s.pos -= dx * k;
    s.moved += Math.abs(dx);
    const v = (-dx * k) / Math.max(0.001, (now - s.lastT) / 1000);
    s.dragV = s.dragV * 0.7 + v * 0.3;
    s.lastX = e.clientX;
    s.lastT = now;
  };

  const onUp = () => {
    const s = sim.current;
    if (!s.dragging) return;
    s.dragging = false;
    const proj = s.pos + Math.max(-3, Math.min(3, s.dragV * 0.22));
    s.target = Math.round(proj);
    s.vel = s.dragV * 0.6;
  };

  const onCardClick = (i: number) => {
    if (sim.current.moved > 6) return;
    goTo(i);
  };

  const tilt = (e: React.PointerEvent, i: number) => {
    if (i !== active || sim.current.dragging) return;
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", ((0.5 - py) * 10).toFixed(2) + "deg");
    el.style.setProperty("--ry", ((px - 0.5) * 12).toFixed(2) + "deg");
    el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
    el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    el.style.setProperty("--sh", "1");
  };

  const untilt = (e: React.PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--sh", "0");
  };

  const css = `
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&display=swap');
.${sc}{--bg:#361219;--grid:rgba(250,247,242,.055);--bezel:#EAE1D4;--bezel-bd:rgba(74,28,36,.18);--ink:#FAF7F2;--tx:#FAF7F2;--tx3:rgba(250,247,242,.45);--shadow:0 2px 2px rgba(0,0,0,.08),0 14px 28px -8px rgba(18,6,9,.36),0 34px 70px -22px rgba(18,6,9,.48);--glass:rgba(74,28,36,.78);--glass-bd:rgba(250,247,242,.14);color:var(--tx)}
@keyframes ${sc}-draw{to{stroke-dashoffset:0}}
@keyframes ${sc}-fade{to{opacity:1}}
@keyframes ${sc}-ink{from{opacity:0;transform:translateY(4px) rotate(-2deg);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.${sc} .cf-card{position:absolute;left:50%;top:50%;will-change:transform;touch-action:pan-y}
.${sc} .cf-tilt{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.${sc} .cf-sheen{background:radial-gradient(360px circle at var(--mx,50%) var(--my,30%),rgba(255,250,244,.32),transparent 45%);mix-blend-mode:soft-light;opacity:var(--sh,0);transition:opacity .3s}
@media (prefers-reduced-motion: reduce){.${sc} *{animation-duration:1ms!important;animation-delay:0ms!important;transition-duration:1ms!important}}
`;

  return (
    <div
      className={cn(
        sc,
        "relative w-full select-none overflow-hidden rounded-[28px] ring-1 ring-[#FAF7F2]/14",
        className
      )}
      style={{ background: "var(--bg)", ...style }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Tailoring Services Showcase"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        }
      }}
    >
      <style>{css}</style>

      {/* Subtle architectural atelier grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px)",
          backgroundSize: `${Math.round(cardW * 0.24)}px ${Math.round(
            cardW * 0.24
          )}px`,
          backgroundPosition: "center center",
          maskImage:
            "radial-gradient(ellipse 75% 70% at 50% 50%, #000 40%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 70% at 50% 50%, #000 40%, transparent 100%)",
        }}
      />

      <div
        ref={stageRef}
        className="relative w-full cursor-grab active:cursor-grabbing"
        style={{ height: stageH }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={() => (sim.current.hover = true)}
        onPointerLeave={() => {
          sim.current.hover = false;
          onUp();
        }}
      >
        <div className="absolute inset-x-0" style={{ top: topPad, height: cardH }}>
          {items.map((it, i) => {
            const slot = Math.round(wrap(i - active));
            const front = narrow ? slot === 0 : Math.abs(slot) <= 1;
            return (
              <div
                key={it.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="cf-card"
                style={{ width: cardW, height: cardH, top: "50%" }}
                onClick={() => onCardClick(i)}
                aria-label={it.label ?? it.note}
                aria-current={i === active ? "true" : undefined}
              >
                <div
                  className="cf-tilt relative h-full w-full p-[6px]"
                  style={{
                    background: "var(--bezel)",
                    boxShadow: "var(--shadow), 0 0 0 1px var(--bezel-bd)",
                    borderRadius: Math.round(cardW * 0.1),
                  }}
                  onPointerMove={(e) => tilt(e, i)}
                  onPointerLeave={untilt}
                >
                  <div
                    className="relative h-full w-full overflow-hidden bg-[#FAF7F2]"
                    style={{ borderRadius: Math.round(cardW * 0.08) }}
                  >
                    {it.content}
                    <div className="cf-sheen pointer-events-none absolute inset-0" />
                  </div>
                </div>
                {front && (
                  <Note
                    text={it.note}
                    place={slot}
                    drawKey={`${it.id}-${drawGen}-${slot}`}
                    sc={sc}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination dots */}
      {showDots && (
        <div
          className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-2 backdrop-blur-md"
          style={{
            background: "var(--glass)",
            boxShadow: "0 0 0 1px var(--glass-bd)",
          }}
        >
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              aria-label={`Show ${it.label ?? it.note}`}
              onClick={() => goTo(i)}
              className="h-1.5 rounded-full outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
              style={{
                width: i === active ? 18 : 6,
                background: i === active ? "var(--tx)" : "var(--tx3)",
                opacity: i === active ? 1 : 0.65,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CardFan;
