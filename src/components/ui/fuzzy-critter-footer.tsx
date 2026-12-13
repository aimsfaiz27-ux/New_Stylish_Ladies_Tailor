"use client";

import * as React from "react";
import * as THREE from "three";
import { createSculptedPlushMesh } from "@/lib/plush-3d";

export type CritterShape = "cloud" | "flower" | "cube" | "triangle" | "bean" | "puff";
export type CritterEyes = "pills" | "short" | "dashes" | "big";

export type Critter = {
  shape: CritterShape;
  /** [root, tip] fur accent colours */
  colors: [string, string];
  eyes: CritterEyes;
  /** Optional transparent PNG image sculpted into a 3D plush mesh */
  image?: string;
  /** Relative size, 0.5 to 1.8 */
  size?: number;
};

export type FooterLink = { label: string; href: string; external?: boolean };
export type FooterColumn = { title: string; links: FooterLink[] };

export type FuzzyCritterFooterProps = {
  wordmark?: string;
  name?: string;
  tagline?: string;
  columns?: FooterColumn[];
  legal?: FooterLink[];
  copyright?: string;
  critters?: Critter[];
  gravity?: number;
  bounce?: number;
  wind?: number;
  density?: number;
  sound?: boolean;
  volume?: number;
  curve?: boolean;
  idleHops?: boolean;
  dropLabel?: string;
  onDrop?: () => void;
  onCritterClick?: (shape: CritterShape) => void;
  className?: string;
};

const CSS =
  ".fcf-root{position:relative;overflow:hidden;width:100%;box-sizing:border-box;padding:72px clamp(20px,5vw,64px) 0;border-top:1px solid rgba(74,28,36,.15);background:#F3EDE3;color:#241114;-webkit-font-smoothing:antialiased}" +
  ".fcf-root *,.fcf-root *::before,.fcf-root *::after{box-sizing:border-box}" +
  ".fcf-top{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,2fr);gap:48px}" +
  ".fcf-name{margin:0;font-family:'Instrument Serif',Georgia,serif;font-size:28px;line-height:1.15;font-weight:400;color:#4A1C24}" +
  ".fcf-tag{margin:10px 0 0;max-width:34ch;font-size:14px;line-height:1.6;color:#5F4649}" +
  ".fcf-cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}" +
  ".fcf-ct{margin:0 0 14px;font-size:12px;text-transform:uppercase;letter-spacing:.16em;line-height:1.2;color:#664C50;font-weight:600}" +
  ".fcf-list{margin:0;padding:0;list-style:none}" +
  ".fcf-list li{margin:0;line-height:1.35}" +
  ".fcf-list li+li{margin-top:10px}" +
  ".fcf-link{position:relative;z-index:3;color:#241114;text-decoration:none;font-size:14px;transition:color .2s ease}" +
  ".fcf-link:hover{color:#4A1C24}" +
  ".fcf-link:focus-visible,.fcf-again:focus-visible{outline:2px solid #4A1C24;outline-offset:3px;border-radius:2px}" +
  ".fcf-bottom{position:relative;z-index:3;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:12px 24px;margin-top:56px;padding-top:20px;border-top:1px solid rgba(74,28,36,.14);font-size:13px;line-height:1.3;color:#5F4649}" +
  ".fcf-legal{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:20px}" +
  ".fcf-legal .fcf-link{font-size:13px;color:#5F4649}" +
  ".fcf-legal .fcf-link:hover{color:#4A1C24}" +
  ".fcf-again{margin:0;padding:0;border:0;background:none;font:inherit;line-height:inherit;color:#4A1C24;font-weight:500;cursor:pointer;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(74,28,36,.35);transition:text-decoration-color .2s ease}" +
  ".fcf-again:hover{text-decoration-color:#4A1C24}" +
  ".fcf-word{position:relative;z-index:1;display:block;left:50%;width:max-content;margin:clamp(48px,7vw,105px) 0 0;padding:0 .04em .04em 0;transform:translateX(-50%);font-family:'Instrument Serif',Georgia,serif;font-size:20vw;font-weight:400;letter-spacing:-.04em;line-height:.84;white-space:nowrap;color:#4A1C24;user-select:none;-webkit-user-select:none}" +
  ".fcf-ch{display:inline-block;transform-origin:50% 0}" +
  ".fcf-stage{position:absolute;left:0;right:0;top:0;bottom:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .4s ease}" +
  ".fcf-stage.fcf-ready{opacity:1}" +
  ".fcf-canvas{position:absolute;inset:0;width:100%;height:100%;max-width:none;display:block}" +
  ".fcf-haze{position:absolute;left:0;right:0;top:0;height:140px;z-index:2;pointer-events:none}" +
  ".fcf-haze i{position:absolute;inset:0}" +
  ".fcf-haze i:nth-child(1){-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);-webkit-mask-image:linear-gradient(#000 0%,#000 55%,transparent 100%);mask-image:linear-gradient(#000 0%,#000 55%,transparent 100%)}" +
  ".fcf-haze i:nth-child(2){-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);-webkit-mask-image:linear-gradient(#000 0%,#000 30%,transparent 70%);mask-image:linear-gradient(#000 0%,#000 30%,transparent 70%)}" +
  ".fcf-haze i:nth-child(3){-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);-webkit-mask-image:linear-gradient(#000 0%,transparent 45%);mask-image:linear-gradient(#000 0%,transparent 45%)}" +
  ".fcf-haze::after{content:'';position:absolute;inset:0;background:linear-gradient(#F3EDE3,transparent 38%)}" +
  ".fcf-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}" +
  "@media (hover:hover) and (pointer:fine){.fcf-root.fcf-over{cursor:grab}}" +
  ".fcf-root.fcf-grab,.fcf-root.fcf-grab *{cursor:grabbing !important;user-select:none;-webkit-user-select:none}" +
  "@media (max-width:760px){.fcf-top{grid-template-columns:minmax(0,1fr);gap:36px}.fcf-cols{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:32px}}" +
  "@media (prefers-reduced-motion:reduce){.fcf-stage,.fcf-link,.fcf-again{transition:none}}";

const DEFAULT_COLUMNS: FooterColumn[] = [];
const DEFAULT_LEGAL: FooterLink[] = [];
const DEFAULT_CRITTERS: Critter[] = [
  { shape: "cube", image: "/images/footer-cutoo/1.png", colors: ["#94D3C9", "#D1EFE9"], eyes: "pills", size: 1.28 },
  { shape: "flower", image: "/images/footer-cutoo/2.png", colors: ["#B83A52", "#E88B9D"], eyes: "short", size: 1.16 },
  { shape: "cloud", image: "/images/footer-cutoo/3.png", colors: ["#B8A2DC", "#E4DAF5"], eyes: "dashes", size: 1.18 },
  { shape: "triangle", image: "/images/footer-cutoo/4.png", colors: ["#ECA378", "#FAD6BE"], eyes: "short", size: 1.16 },
  { shape: "bean", image: "/images/footer-cutoo/5.png", colors: ["#8AA4D6", "#CBD8F2"], eyes: "big", size: 1.15 },
];

export type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  r: number;
  wall: number;
  live: boolean;
  held: boolean;
  onFloor: boolean;
};
export type World = {
  w: number;
  h: number;
  floor: number;
  gravity: number;
  bounce: number;
};
export type Hand = { x: number; y: number };

export function unitFor(w: number) {
  return Math.max(46, Math.min(156, w < 640 ? w / 7.8 : w / 8.8));
}

export function floorFor(unit: number) {
  return 10 + unit * 0.14;
}

export function makeBody(r: number, wall = r): Body {
  return {
    x: 0,
    y: -9999,
    vx: 0,
    vy: 0,
    a: 0,
    va: 0,
    r,
    wall,
    live: false,
    held: false,
    onFloor: false,
  };
}

export function dropStart(
  b: Body,
  i: number,
  n: number,
  world: World,
  rnd: () => number
) {
  const lane = (i + 0.5 + (rnd() - 0.5) * 0.55) / n;
  b.live = true;
  b.held = false;
  b.onFloor = false;
  b.x = Math.min(world.w - b.wall, Math.max(b.wall, lane * world.w));
  b.y = world.h + b.r + 40 + rnd() * 160;
  b.vx = (rnd() - 0.5) * 140;
  b.vy = -60 - rnd() * 120;
  b.a = (rnd() - 0.5) * 1.1;
  b.va = (rnd() - 0.5) * 3;
}

export function restInRow(bodies: Body[], world: World) {
  const gap = world.w / (bodies.length + 1);
  bodies.forEach((b, i) => {
    b.live = true;
    b.x = gap * (i + 1);
    b.y = world.floor + b.r;
    b.vx = b.vy = b.a = b.va = 0;
    b.onFloor = true;
  });
}

export function stepBodies(
  bodies: Body[],
  world: World,
  dt: number,
  hand: Hand | null
): number[] {
  const impacts: number[] = [];
  const e = Math.max(0, Math.min(0.9, world.bounce));
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    impacts[i] = 0;
    if (!b.live) continue;
    if (b.held && hand) {
      const tx = Math.min(world.w - b.wall, Math.max(b.wall, hand.x));
      const ty = Math.min(
        world.h - b.r * 0.6,
        Math.max(world.floor + b.r, hand.y)
      );
      b.vx = (tx - b.x) * 18;
      b.vy = (ty - b.y) * 18;
      b.va += (-b.vx * 0.00025 - b.va) * 4 * dt;
    } else b.vy -= world.gravity * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.a += b.va * dt;
    b.onFloor = false;
    if (b.y - b.r < world.floor) {
      b.y = world.floor + b.r;
      if (b.vy < -80) impacts[i] = Math.min(1, -b.vy / 1400);
      b.vy = -b.vy * e;
      if (Math.abs(b.vy) < 60) b.vy = 0;
      b.onFloor = true;
      b.vx *= 1 - 3 * dt;
      b.va += (-b.vx / b.r - b.va) * Math.min(1, 3 * dt);
    }
    if (b.x - b.wall < 0) {
      b.x = b.wall;
      b.vx = Math.abs(b.vx) * e;
    }
    if (b.x + b.wall > world.w) {
      b.x = world.w - b.wall;
      b.vx = -Math.abs(b.vx) * e;
    }
    b.va *= 1 - 0.6 * dt;
    if (b.onFloor) {
      const tilt = Math.atan2(Math.sin(b.a), Math.cos(b.a));
      b.va += -tilt * 38 * dt;
      b.va *= 1 - 4 * dt;
    }
  }
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const p = bodies[i],
        q = bodies[j];
      if (!p.live || !q.live) continue;
      const dx = q.x - p.x,
        dy = q.y - p.y,
        d = Math.hypot(dx, dy),
        min = (p.r + q.r) * 0.92;
      if (d <= 0 || d >= min) continue;
      const nx = dx / d,
        ny = dy / d,
        half = (min - d) / 2;
      p.x -= nx * half;
      p.y -= ny * half;
      q.x += nx * half;
      q.y += ny * half;
      const closing = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      if (closing < 0) {
        const jn = (-(1 + e) * closing) / 2;
        p.vx -= jn * nx;
        p.vy -= jn * ny;
        q.vx += jn * nx;
        q.vy += jn * ny;
        const slide = (q.vx - p.vx) * -ny + (q.vy - p.vy) * nx;
        p.va += slide * 0.002;
        q.va -= slide * 0.002;
      }
    }
  }
  for (const b of bodies) {
    if (!b.live) continue;
    if (b.x - b.wall < 0) b.x = b.wall;
    if (b.x + b.wall > world.w) b.x = world.w - b.wall;
    if (b.y - b.r < world.floor) {
      b.y = world.floor + b.r;
      if (b.vy < 0) b.vy = 0;
    }
    if (b.held && hand && b.y > world.h - b.r * 0.6) b.y = world.h - b.r * 0.6;
  }
  return impacts;
}

export function bodyAt(bodies: Body[], x: number, y: number) {
  for (let i = bodies.length - 1; i >= 0; i--) {
    const b = bodies[i];
    if (b.live && Math.hypot(b.x - x, b.y - y) < b.r * 0.95) return i;
  }
  return -1;
}

export function arcFor(i: number, n: number, w: number) {
  const c = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
  return { x: w * 0.14 * c, y: w * 0.2 * c * c, deg: w * 13 * c };
}

export function bendFor(top: number, height: number, viewport: number) {
  const seen = (viewport - top) / Math.max(1, height);
  return 1 - Math.min(1, Math.max(0, seen));
}

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

type Rig = {
  shape: CritterShape;
  reach: number;
  outer: THREE.Group;
  inner: THREE.Group;
  shadow: THREE.Mesh;
  u: {
    uJolt: { value: number };
    uStroke: { value: number };
    uHand: { value: THREE.Vector3 };
  };
  k: number;
  yaw: number;
  spin: number;
  spinV: number;
  sq: number;
  sqV: number;
  lastThud: number;
};

export default function FuzzyCritterFooter({
  wordmark = "Stitching",
  name = "New Stylish Ladies Tailor",
  tagline = "1999 se ladies silai cutting alteration aur embroidery ka bharosemand naam.",
  columns = DEFAULT_COLUMNS,
  legal = DEFAULT_LEGAL,
  copyright = "New Stylish Ladies Tailor",
  critters = DEFAULT_CRITTERS,
  gravity = 2600,
  bounce = 0.32,
  wind = 1,
  density = 1,
  sound = true,
  volume = 0.35,
  curve = true,
  idleHops = true,
  dropLabel = "",
  onDrop,
  onCritterClick,
  className,
}: FuzzyCritterFooterProps) {
  const rootRef = React.useRef<HTMLElement | null>(null);
  const wordRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const hazeRef = React.useRef<HTMLDivElement | null>(null);
  const dropRef = React.useRef(() => {});
  const live = React.useRef({ onDrop, onCritterClick, sound, volume });
  live.current = { onDrop, onCritterClick, sound, volume };
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    const root = rootRef.current,
      stage = stageRef.current;
    if (!root || !stage) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gl: THREE.WebGLRenderer;
    try {
      gl = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }
    gl.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    gl.setClearColor(0x000000, 0);
    gl.domElement.className = "fcf-canvas";
    stage.appendChild(gl.domElement);

    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(0, 1, 1, 0, -2000, 2000);
    cam.position.z = 1000;
    const world: World = { w: 1, h: 1, floor: 10, gravity, bounce };
    let unit = 100;

    const place = () => {
      const row = root.querySelector(".fcf-bottom") as HTMLElement | null;
      const word = wordRef.current,
        haze = hazeRef.current;
      if (row) {
        const top = row.offsetTop + row.offsetHeight + 6;
        stage.style.top = top + "px";
        if (haze) {
          haze.style.top = top + "px";
          haze.style.height =
            Math.max(36, (word ? word.offsetTop : top + 140) - top - 4) + "px";
        }
      }
      world.w = Math.max(1, stage.clientWidth);
      world.h = Math.max(1, stage.clientHeight);
      gl.setSize(world.w, world.h, false);
      cam.right = world.w;
      cam.top = world.h;
      cam.updateProjectionMatrix();
      unit = unitFor(world.w);
      world.floor = floorFor(unit);
    };
    place();

    const clock = { value: 0 };
    const windU = { value: reduced ? 0 : wind };
    const sun = { value: new THREE.Vector3(0.45, 0.9, 0.85) };

    const blob = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const x = c.getContext("2d");
      if (x) {
        const g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
        g.addColorStop(0, "rgba(36,17,20,0.34)");
        g.addColorStop(0.55, "rgba(36,17,20,0.14)");
        g.addColorStop(1, "rgba(36,17,20,0)");
        x.fillStyle = g;
        x.fillRect(0, 0, 64, 64);
      }
      return new THREE.CanvasTexture(c);
    })();

    const furPerToy = Math.round(
      560 * Math.max(0.25, density) * (world.w < 640 ? 0.55 : 1)
    );

    const bodies: Body[] = [];
    const rigs: Rig[] = critters.map((spec, i) => {
      const k = Math.max(0.5, Math.min(1.8, spec.size ?? 1));
      const yaw = -0.18 + hash(i * 3.3) * 0.26;
      const reach = 0.68;
      const u = {
        uJolt: { value: 0 },
        uStroke: { value: 0 },
        uHand: { value: new THREE.Vector3(9, 9, 9) },
      };

      const inner = new THREE.Group();
      inner.rotation.set(0.14, yaw, 0);

      if (spec.image) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          const { group: sculpted } = createSculptedPlushMesh(img, {
            furCount: furPerToy,
            seedOffset: i * 197,
            segments: 44,
            size: 1.44,
            maxDepth: 0.34,
            strataLayers: 11,
            uniforms: {
              uTime: clock,
              uWind: windU,
              uSun: sun,
              ...u,
            },
          });
          inner.add(sculpted);
        };
        img.src = spec.image;
      }

      const outer = new THREE.Group();
      outer.add(inner);
      outer.scale.setScalar(unit * k);
      scene.add(outer);

      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          map: blob,
          transparent: true,
          depthWrite: false,
        })
      );
      shadow.position.z = -900;
      shadow.visible = false;
      scene.add(shadow);

      bodies.push(makeBody(unit * 0.66 * k, unit * reach * k));
      return {
        shape: spec.shape,
        reach,
        outer,
        inner,
        shadow,
        u,
        k,
        yaw,
        spin: 0,
        spinV: 0,
        sq: 0,
        sqV: 0,
        lastThud: 0,
      };
    });

    let audio: AudioContext | null = null;
    const wake = () => {
      if (!live.current.sound) return;
      try {
        if (!audio) audio = new AudioContext();
        if (audio.state === "suspended") void audio.resume();
      } catch {
        audio = null;
      }
    };

    const blip = (
      from: number,
      to: number,
      dur: number,
      gain: number,
      type: OscillatorType = "sine"
    ) => {
      if (!audio || audio.state !== "running" || !live.current.sound) return;
      const t = audio.currentTime,
        o = audio.createOscillator(),
        g = audio.createGain();
      const peak = Math.max(0, Math.min(1, live.current.volume)) * gain;
      o.type = type;
      o.frequency.setValueAtTime(from, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    };

    const timers: number[] = [];
    const later = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };

    const drop = () => {
      timers.forEach(clearTimeout);
      timers.length = 0;
      if (reduced) {
        restInRow(bodies, world);
        live.current.onDrop?.();
        return;
      }
      const start = performance.now();
      bodies.forEach((b, i) => {
        const at = i * 240 + Math.random() * 110;
        if (!b.live) {
          b.y = -9999;
          later(at, () => dropIn(i));
          return;
        }
        later(i * 65, () => {
          if (held === i) release();
          b.onFloor = false;
          b.vy =
            1.25 *
            Math.sqrt(
              2 * world.gravity * Math.max(0, world.h - b.y + b.r * 1.5 + 60)
            );
          b.vx += (Math.random() - 0.5) * 120;
          b.va += (Math.random() - 0.5) * 6;
          leaving[i] = start + 520 + at;
        });
      });
      live.current.onDrop?.();
    };

    const dropIn = (i: number) => {
      leaving[i] = 0;
      dropStart(bodies[i], i, bodies.length, world, Math.random);
      const r = rigs[i];
      r.spin = (Math.random() - 0.5) * 2.2;
      r.spinV = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 4);
      r.sq = r.sqV = 0;
    };

    const leaving = bodies.map(() => 0);
    dropRef.current = drop;
    let dropped = false;
    const watch = () => {
      if (dropped) return;
      const r = root.getBoundingClientRect();
      if (
        bendFor(r.top, r.height, window.innerHeight) <= 0.015 ||
        r.bottom <= window.innerHeight + 2
      ) {
        dropped = true;
        later(curve && !reduced ? 240 : 0, drop);
      }
    };
    window.addEventListener("scroll", watch, { passive: true });
    window.addEventListener("resize", watch);

    let hx = -1e4,
      hy = -1e4,
      hvx = 0,
      hvy = 0,
      lastMove = 0;
    let held = -1,
      grabAt = { x: 0, y: 0 },
      moved = false;
    const local = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      return { x: e.clientX - r.left, y: r.bottom - e.clientY };
    };

    const track = (e: PointerEvent) => {
      const p = local(e),
        now = performance.now(),
        dt = Math.max(8, now - lastMove) / 1000;
      hvx = (p.x - hx) / dt;
      hvy = (p.y - hy) / dt;
      hx = p.x;
      hy = p.y;
      lastMove = now;
      if (Math.abs(hvx) > 4000 || Math.abs(hvy) > 4000) hvx = hvy = 0;
      if (held < 0) root.classList.toggle("fcf-over", bodyAt(bodies, p.x, p.y) >= 0);
    };

    const leave = () => {
      hx = hy = -1e4;
      root.classList.remove("fcf-over");
    };

    const dragMove = (e: PointerEvent) => {
      track(e);
      if (Math.hypot(hx - grabAt.x, hy - grabAt.y) > 6) moved = true;
    };

    const release = () => {
      window.removeEventListener("pointermove", dragMove);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      root.classList.remove("fcf-grab");
      const i = held;
      held = -1;
      if (i < 0) return;
      const b = bodies[i];
      b.held = false;
      if (!moved) {
        b.vy = 920 + Math.random() * 240;
        b.vx += (Math.random() - 0.5) * 280;
        b.va += (Math.random() - 0.5) * 8;
        b.onFloor = false;
        blip(220, 520, 0.12, 0.32);
        later(90, () => blip(520, 240, 0.18, 0.22));
        live.current.onCritterClick?.(rigs[i].shape);
      } else {
        const v = Math.hypot(b.vx, b.vy),
          cap = 2600;
        if (v > cap) {
          b.vx *= cap / v;
          b.vy *= cap / v;
        }
      }
    };

    const grab = (e: PointerEvent) => {
      if (reduced || (e.target as Element).closest("a,button,input")) return;
      const p = local(e),
        i = bodyAt(bodies, p.x, p.y);
      if (i < 0) return;
      e.preventDefault();
      wake();
      blip(520, 980, 0.07, 0.32);
      held = i;
      bodies[i].held = true;
      grabAt = p;
      moved = false;
      hx = p.x;
      hy = p.y;
      root.classList.add("fcf-grab");
      window.addEventListener("pointermove", dragMove);
      window.addEventListener("pointerup", release);
      window.addEventListener("pointercancel", release);
    };

    root.addEventListener("pointermove", track);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("pointerdown", grab);

    const ro = new ResizeObserver(() => {
      place();
      bodies.forEach((b, i) => {
        b.r = unit * 0.66 * rigs[i].k;
        b.wall = unit * rigs[i].reach * rigs[i].k;
        b.x = Math.min(world.w - b.wall, Math.max(b.wall, b.x));
        if (b.live && b.y - b.r < world.floor) b.y = world.floor + b.r;
      });
      if (reduced && dropped) restInRow(bodies, world);
    });
    ro.observe(stage);
    ro.observe(root);

    let onScreen = false,
      raf = 0,
      last = performance.now(),
      time = 0,
      nextHop = 4;
    const handLocal = new THREE.Vector3();

    const frame = (now: number) => {
      raf = 0;
      if (!onScreen) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      time += dt;
      clock.value = time;

      if (!reduced) {
        const hand = held >= 0 ? { x: hx, y: hy } : null;
        for (let s = 0; s < 3; s++) {
          const hits = stepBodies(bodies, world, dt / 3, hand);
          hits.forEach((h, i) => {
            if (h <= 0) return;
            const r = rigs[i];
            r.u.uJolt.value = h;
            r.sqV -= h * 8;
            const t = performance.now();
            if (h >= 0.12 && t - r.lastThud > 140) {
              r.lastThud = t;
              blip(150 - r.k * 28, 60, 0.16, 0.45 * h, "triangle");
            }
          });
        }
        leaving.forEach((at, i) => {
          const b = bodies[i];
          if (at <= 0 || !b.live) return;
          if (b.y - b.r * 1.5 > world.h || now > at + 400) {
            b.live = false;
            b.y = -9999;
            b.vx = b.vy = 0;
            leaving[i] = -1;
            later(Math.max(0, at - now), () => dropIn(i));
          }
        });
      }

      const aware = hx > -1000;
      bodies.forEach((b, i) => {
        const r = rigs[i];
        r.shadow.visible = b.live;
        r.outer.visible = b.live;
        if (!b.live) return;

        if (!reduced) {
          if (held < 0 && aware && Math.hypot(b.x - hx, b.y - hy) < b.r * 1.05) {
            b.vx += hvx * 0.06;
            if (hvy > 0) b.vy += hvy * 0.05;
            b.va -= hvx * 0.0006;
            r.inner.worldToLocal(handLocal.set(hx, hy, unit * 0.4));
            r.u.uHand.value.copy(handLocal);
            r.u.uStroke.value = Math.min(1, r.u.uStroke.value + 0.22);
          }
          r.u.uStroke.value *= Math.pow(0.05, dt);
          r.u.uJolt.value *= Math.pow(0.03, dt);

          const dx = aware ? hx - b.x : 0,
            dy = aware ? hy - b.y : 0,
            dist = Math.hypot(dx, dy) || 1;
          const reachAmt = aware ? Math.min(1, dist / 240) : 0;
          const ca = Math.cos(-b.a),
            sa = Math.sin(-b.a);
          const gx = ((dx / dist) * ca - (dy / dist) * sa) * reachAmt;
          const gy = ((dx / dist) * sa + (dy / dist) * ca) * reachAmt;

          // Pronounced 3D sculptural tilt toward pointer so depth planes read unmistakably 3D
          r.inner.rotation.x = 0.14 - gy * 0.24;
          r.inner.rotation.y = r.yaw + r.spin + gx * 0.38;

          if (b.onFloor || b.y - b.r < world.floor + 3) {
            r.spinV += (-r.spin * 60 - r.spinV * 9) * dt;
          } else {
            r.spinV += (-r.spin * 16 - r.spinV * 2) * dt;
          }
          r.spin = Math.max(-0.56, Math.min(0.56, r.spin + r.spinV * dt));

          const target = b.onFloor ? 0 : Math.min(0.14, Math.abs(b.vy) / 6000);
          r.sqV += ((target - r.sq) * 220 - r.sqV * 11) * dt;
          r.sq += r.sqV * dt;
        }

        const breath = reduced ? 1 : 1 + Math.sin(time * 2 + b.r) * 0.015;
        const sy = breath * (1 + r.sq),
          sx = (2 - breath) * (1 - r.sq * 0.55);
        r.outer.position.set(b.x, b.y - (1 - sy) * b.r * 0.55, 0);
        r.outer.rotation.z = b.a;
        r.outer.scale.set(unit * r.k * sx, unit * r.k * sy, unit * r.k);

        const lift = Math.max(0, b.y - b.r - world.floor);
        r.shadow.position.set(b.x, world.floor - 1, -900);
        r.shadow.scale.set(
          b.r * 2.1 * (1 - Math.min(0.55, lift / 500)),
          b.r * 0.42,
          1
        );
        (r.shadow.material as THREE.MeshBasicMaterial).opacity =
          0.9 - Math.min(0.75, lift / 420);
      });

      hvx *= 0.6;
      hvy *= 0.6;
      if (idleHops && !reduced && time > nextHop) {
        nextHop = time + 3.5 + Math.random() * 3;
        const resting = bodies.filter((b) => b.live && b.onFloor && !b.held);
        const b = resting[Math.floor(Math.random() * resting.length)];
        if (b) {
          b.vy = 640 + Math.random() * 280;
          b.va += (Math.random() - 0.5) * 5;
        }
      }

      gl.render(scene, cam);
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      ([en]) => {
        onScreen = en.isIntersecting;
        if (onScreen) watch();
        if (onScreen && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      },
      { threshold: [0, 0.2, 0.4] }
    );
    io.observe(root);
    setReady(true);

    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", watch);
      window.removeEventListener("resize", watch);
      root.removeEventListener("pointermove", track);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointerdown", grab);
      window.removeEventListener("pointermove", dragMove);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      root.classList.remove("fcf-over", "fcf-grab");
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      blob.dispose();
      gl.dispose();
      gl.forceContextLoss();
      gl.domElement.remove();
      if (audio) void audio.close();
      setReady(false);
    };
  }, [critters, gravity, bounce, wind, density, idleHops, curve]);

  React.useEffect(() => {
    const word = wordRef.current,
      root = rootRef.current;
    if (!word || !root) return;
    const fit = () => {
      word.style.fontSize = "100px";
      const natural = word.scrollWidth;
      if (natural > 0)
        word.style.fontSize =
          Math.max(40, (100 * root.clientWidth * 0.94) / natural) + "px";
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) fit();
    }).catch(() => {});
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [wordmark]);

  React.useEffect(() => {
    const word = wordRef.current,
      root = rootRef.current;
    if (
      !word ||
      !root ||
      !curve ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const glyphs = Array.from(word.querySelectorAll(".fcf-ch")) as HTMLElement[];
    let bend = 1,
      raf = 0;
    const aim = () => {
      const r = root.getBoundingClientRect();
      return bendFor(r.top, r.height, window.innerHeight);
    };
    const paint = (w: number) => {
      glyphs.forEach((g, i) => {
        const a = arcFor(i, glyphs.length, w);
        g.style.transform =
          w < 1e-3
            ? ""
            : "translate(" +
              a.x.toFixed(4) +
              "em," +
              a.y.toFixed(4) +
              "em) rotate(" +
              a.deg.toFixed(2) +
              "deg)";
      });
    };
    const tick = () => {
      raf = 0;
      const goal = aim();
      bend += (goal - bend) * 0.14;
      if (Math.abs(goal - bend) < 1e-3) bend = goal;
      paint(bend);
      if (bend !== goal) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    bend = aim();
    paint(bend);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      glyphs.forEach((g) => (g.style.transform = ""));
    };
  }, [wordmark, curve]);

  return (
    <footer ref={rootRef} className={"fcf-root" + (className ? " " + className : "")}>
      <style>{CSS}</style>
      <div className="fcf-top">
        <div>
          <p className="fcf-name">{name}</p>
          <p className="fcf-tag">{tagline}</p>
        </div>
        <nav className="fcf-cols" aria-label="Footer">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="fcf-ct">{col.title}</p>
              <ul className="fcf-list">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a
                      className="fcf-link"
                      href={l.href}
                      target={l.external ? "_blank" : undefined}
                      rel={l.external ? "noopener noreferrer" : undefined}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="fcf-bottom">
        <span>{copyright}</span>
        <span className="fcf-legal">
          {legal.map((l) => (
            <a
              key={l.label}
              className="fcf-link"
              href={l.href}
              target={l.external ? "_blank" : undefined}
              rel={l.external ? "noopener noreferrer" : undefined}
            >
              {l.label}
            </a>
          ))}
          {dropLabel ? (
            <button type="button" className="fcf-again" onClick={() => dropRef.current()}>
              {dropLabel}
            </button>
          ) : null}
        </span>
      </div>
      <div ref={wordRef} className="fcf-word" aria-label={wordmark} role="img">
        {Array.from(wordmark).map((ch, i) => (
          <span key={i} className="fcf-ch" aria-hidden="true">
            {ch}
          </span>
        ))}
      </div>
      <div
        ref={stageRef}
        className={"fcf-stage" + (ready ? " fcf-ready" : "")}
        aria-hidden="true"
      />
      <div ref={hazeRef} className="fcf-haze" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <p className="fcf-sr">
        Paanch tailoring plushies footer mein baithe hain. Pakad kar ghumayein ya click karke uchalein.
      </p>
    </footer>
  );
}
