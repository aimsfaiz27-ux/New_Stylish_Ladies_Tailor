"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, Eye } from "lucide-react";

export type LensSlide = {
  id?: string;
  title: string;
  /** Ensemble heading rendered cleanly below the active lens garment. */
  kicker?: string;
  /** Short description below the title. */
  caption?: string;
  /** Photo URL. */
  image: string;
  alt?: string;
};

export type CurvedLensCarouselProps = {
  slides: LensSlide[];
  /** Small top label. */
  label?: React.ReactNode;
  /** How hard the lens bends the outer cards. 0 is flat. */
  bend?: number;
  /** Card fill behind transparent cutout photos. */
  cardSurface?: string;
  /** Canvas stage height. */
  height?: string;
  className?: string;
  onChange?: (index: number) => void;
  onSlideClick?: (index: number, slide: LensSlide) => void;
  centerActionLabel?: string;
  onOrderSlide?: (index: number, slide: LensSlide) => void;
  orderActionLabel?: string;
};

export function wrap(i: number, n: number): number {
  return n > 0 ? ((i % n) + n) % n : 0;
}

export function offsetOf(i: number, pos: number, n: number): number {
  if (n <= 0) return 0;
  return wrap(i - pos + n / 2, n) - n / 2;
}

export function restFor(pos: number, velocity: number, max = 3): number {
  const throwTo = pos + Math.max(-max, Math.min(max, velocity * 0.18));
  return Math.round(throwTo);
}

export function springStep(
  pos: number,
  vel: number,
  target: number,
  dt: number,
  omega = 11
): [number, number] {
  const a = (target - pos) * omega * omega - vel * 2 * omega;
  const v = vel + a * dt;
  return [pos + v * dt, v];
}

export function cardSize(w: number, h: number): [number, number] {
  const cw = Math.min(w < 640 ? w * 0.56 : w * 0.24, h * 0.56);
  return [Math.round(cw), Math.round(cw * 1.25)];
}

const VERT =
  "attribute vec2 aPos;" +
  "uniform vec2 uRes;uniform vec2 uSize;uniform float uX;uniform float uBend;uniform float uVel;uniform float uIntro;uniform float uLift;" +
  "varying vec2 vUv;varying float vX;" +
  "void main(){" +
  "vec2 p=vec2(uX+(aPos.x-.5)*uSize.x,(aPos.y-.5)*uSize.y);" +
  "p.y-=(1.-uIntro)*uSize.y*.75;" +
  "vec2 n=p/(uRes*.5);" +
  "float x=clamp(n.x,-1.4,1.4);" +
  "n.y*=1.+uBend*x*x;" +
  "n.y+=uVel*.045*sin(aPos.x*3.14159)*(aPos.y-.5);" +
  "n.x*=1.-.06*uBend*x*x;n.y+=uLift;" +
  "vUv=aPos;vX=x;" +
  "gl_Position=vec4(n,0.,1.);}";

const FRAG =
  "precision highp float;" +
  "uniform sampler2D uTex;uniform vec2 uSize;uniform float uAspect;uniform float uVel;uniform float uIntro;uniform float uShift;uniform float uReady;" +
  "varying vec2 vUv;varying float vX;" +
  "float box(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}" +
  "void main(){" +
  "float a=uSize.x/uSize.y;vec2 uv=vUv-.5;" +
  "if(uAspect>a)uv.x*=a/uAspect;else uv.y*=uAspect/a;" +
  "uv=uv+.5;uv.x+=uShift;" +
  "float ca=(.0008+.0032*vX*vX)*(1.+abs(uVel)*0.9);" +
  "vec3 c=vec3(texture2D(uTex,uv+vec2(ca,0.)).r,texture2D(uTex,uv).g,texture2D(uTex,uv-vec2(ca,0.)).b);" +
  "c=mix(vec3(.95,.93,.89),c,uReady);" +
  "c*=1.-.18*min(1.,vX*vX);" +
  "float d=box((vUv-.5)*uSize,uSize*.5,18.);" +
  "float rim=smoothstep(-4.,0.,d);" +
  "c=mix(c,vec3(.29,.11,.14),rim*.12);" +
  "float al=smoothstep(.75,-.75,d)*uIntro;" +
  "gl_FragColor=vec4(c*al,al);}";

function makeCardCanvasTexture(img: HTMLImageElement, fillHex: string) {
  const cw = 512;
  const ch = 640;
  const off = document.createElement("canvas");
  off.width = cw;
  off.height = ch;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  ctx.fillStyle = fillHex;
  ctx.fillRect(0, 0, cw, ch);

  const grad = ctx.createRadialGradient(
    cw * 0.5,
    ch * 0.45,
    30,
    cw * 0.5,
    ch * 0.5,
    cw * 0.72
  );
  grad.addColorStop(0, "rgba(255,252,248,0.88)");
  grad.addColorStop(1, "rgba(234,225,212,0.45)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cw, ch);

  const pad = 28;
  const maxW = cw - pad * 2;
  const maxH = ch - pad * 2;
  const iw = img.naturalWidth || cw;
  const ih = img.naturalHeight || ch;
  const scale = Math.min(maxW / iw, maxH / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);

  return off;
}

export default function CurvedLensCarousel({
  slides,
  label = "Muntakhib Jode",
  bend = 0.28,
  cardSurface = "#FAF7F2",
  height = "460px",
  className = "",
  onChange,
  onSlideClick,
  centerActionLabel = "Card Kholein",
  onOrderSlide,
  orderActionLabel = "Is Jode Ka Order Karein",
}: CurvedLensCarouselProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [active, setActive] = React.useState(0);
  const [webglReady, setWebglReady] = React.useState(true);

  const stateRef = React.useRef({
    pos: 0,
    vel: 0,
    target: 0,
    dragging: false,
    lastX: 0,
    dragV: 0,
    lastT: 0,
    active: 0,
    introStart: 0,
    moved: 0,
    cw: 220,
    ch: 275,
    stride: 280,
  });

  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  const onSlideClickRef = React.useRef(onSlideClick);
  onSlideClickRef.current = onSlideClick;

  const slidesKey = slides.map((s) => s.image).join("|");
  const n = slides.length;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root || n === 0) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) {
      setWebglReady(false);
      return;
    }

    setWebglReady(true);
    const comp = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const vs = comp(gl.VERTEX_SHADER, VERT);
    const fs = comp(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      setWebglReady(false);
      return;
    }
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uSize = gl.getUniformLocation(prog, "uSize");
    const uX = gl.getUniformLocation(prog, "uX");
    const uBend = gl.getUniformLocation(prog, "uBend");
    const uVel = gl.getUniformLocation(prog, "uVel");
    const uIntro = gl.getUniformLocation(prog, "uIntro");
    const uLift = gl.getUniformLocation(prog, "uLift");
    const uTex = gl.getUniformLocation(prog, "uTex");
    const uAspect = gl.getUniformLocation(prog, "uAspect");
    const uShift = gl.getUniformLocation(prog, "uShift");
    const uReady = gl.getUniformLocation(prog, "uReady");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const textures = slides.map((sl) => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([243, 237, 227, 255])
      );
      const entry = { tex, aspect: 0.8, ready: 0 };
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => {
        if (!entry.tex) return;
        const compositeCanvas = makeCardCanvasTexture(im, cardSurface);
        gl.bindTexture(gl.TEXTURE_2D, entry.tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          compositeCanvas
        );
        entry.aspect = 0.8;
        entry.ready = 1;
      };
      im.src = sl.image;
      return entry;
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = root.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(root);

    stateRef.current.introStart = performance.now();
    let raf = 0;
    let prev = performance.now();
    let isVisible = true;

    const frame = (now: number) => {
      if (!isVisible) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.033, (now - prev) / 1000);
      prev = now;
      const st = stateRef.current;

      if (!st.dragging) {
        const [np, nv] = springStep(st.pos, st.vel, st.target, dt, 11);
        st.pos = np;
        st.vel = nv;
        if (Math.abs(st.target - st.pos) < 0.0006 && Math.abs(st.vel) < 0.002) {
          st.pos = st.target;
          st.vel = 0;
        }
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const [cw, ch] = cardSize(w, h);
      const stride = cw * 1.24;
      st.cw = cw;
      st.ch = ch;
      st.stride = stride;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform2f(uRes, w, h);
      gl.uniform2f(uSize, cw, ch);
      gl.uniform1f(uBend, bend);
      gl.uniform1f(uVel, st.vel);
      gl.uniform1f(uLift, 0.0);

      const introRaw = Math.min(1, (now - st.introStart) / 650);
      const introEase = 1 - Math.pow(1 - introRaw, 3);

      const drawOrder: { i: number; off: number }[] = [];
      for (let i = 0; i < n; i++) {
        const off = offsetOf(i, st.pos, n);
        if (Math.abs(off) <= 2.9) {
          drawOrder.push({ i, off });
        }
      }
      drawOrder.sort((a, b) => Math.abs(b.off) - Math.abs(a.off));

      for (const { i, off } of drawOrder) {
        const tx = textures[i];
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tx.tex);
        gl.uniform1i(uTex, 0);
        gl.uniform1f(uX, off * stride);
        gl.uniform1f(uAspect, tx.aspect);
        gl.uniform1f(uShift, Math.max(-0.08, Math.min(0.08, -off * 0.025)));
        gl.uniform1f(uReady, tx.ready);
        gl.uniform1f(uIntro, introEase);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      const cur = wrap(Math.round(st.pos), n);
      if (cur !== st.active) {
        st.active = cur;
        setActive(cur);
        onChangeRef.current?.(cur);
      }
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              isVisible = visible;
              if (visible && !raf) {
                prev = performance.now();
                raf = requestAnimationFrame(frame);
              } else if (!visible && raf) {
                cancelAnimationFrame(raf);
                raf = 0;
              }
            },
            { threshold: 0.01, rootMargin: "120px 0px" }
          )
        : null;
    io?.observe(canvas);

    raf = requestAnimationFrame(frame);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      ro.disconnect();
      for (const tx of textures) {
        if (tx.tex) gl.deleteTexture(tx.tex);
      }
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [n, slidesKey, bend, cardSurface]);

  const stepBy = React.useCallback((delta: number) => {
    stateRef.current.target = Math.round(stateRef.current.target) + delta;
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    const st = stateRef.current;
    st.dragging = true;
    st.lastX = e.clientX;
    st.lastT = performance.now();
    st.dragV = 0;
    st.moved = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = stateRef.current;
    if (!st.dragging) return;
    const now = performance.now();
    const dx = e.clientX - st.lastX;
    st.moved += Math.abs(dx);
    const dp = -dx / Math.max(160, st.stride);
    st.pos += dp;
    const dt = Math.max(0.001, (now - st.lastT) / 1000);
    const v = dp / dt;
    st.dragV = st.dragV * 0.65 + v * 0.35;
    st.lastX = e.clientX;
    st.lastT = now;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = stateRef.current;
    if (!st.dragging) return;
    st.dragging = false;

    if (st.moved < 8 && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const clickOffset = relX / Math.max(160, st.stride);
      const targetOffset = Math.round(clickOffset);
      if (Math.abs(targetOffset) === 0) {
        const idx = wrap(Math.round(st.pos), n);
        onSlideClickRef.current?.(idx, slides[idx]);
      } else {
        st.target = Math.round(st.pos) + targetOffset;
        st.vel = 0;
      }
      return;
    }

    st.target = restFor(st.pos, st.dragV, 3);
    st.vel = st.dragV * 0.55;
  };

  const curSlide = slides[active] ?? slides[0];

  return (
    <div
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          stepBy(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepBy(-1);
        }
      }}
      className={`relative w-full select-none focus:outline-none ${className}`}
    >
      {/* Clean top meta row directly on the charcoal-burgundy background */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 pb-2 text-[#EAE1D4]/80">
        <span className="text-xs font-medium uppercase tracking-[0.2em]">
          {label}
        </span>
        <span className="text-xs font-medium uppercase tracking-[0.18em]">
          Click Ya Drag Karein
        </span>
      </div>

      {/* Seamless full-width WebGL Curved Lens Stage (zero outer box card) */}
      <div ref={rootRef} className="relative w-full overflow-hidden" style={{ height }}>
        {webglReady ? (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
          />
        ) : (
          <div className="flex h-full items-center justify-center gap-5 px-6 py-4">
            {[-1, 0, 1].map((delta) => {
              const idx = wrap(active + delta, n);
              const sl = slides[idx];
              return (
                <button
                  key={`${sl.title}-${delta}`}
                  type="button"
                  onClick={() =>
                    delta === 0 ? onSlideClick?.(idx, sl) : stepBy(delta)
                  }
                  className={`overflow-hidden rounded-2xl bg-[#FAF7F2] p-3 ring-1 ring-[#FAF7F2]/15 transition-transform duration-300 ${
                    delta === 0
                      ? "h-[300px] w-[240px] scale-105 shadow-lg"
                      : "hidden h-[250px] w-[200px] scale-95 opacity-80 sm:block"
                  }`}
                >
                  <img
                    src={sl.image}
                    alt={sl.alt ?? sl.title}
                    className="h-full w-full object-contain"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Caption directly below the garments without obstructing the clothes */}
      {curSlide && (
        <div className="mx-auto mt-3 max-w-2xl px-6 text-center">
          {curSlide.kicker && (
            <p className="font-instrument-serif text-3xl text-[#FAF7F2] sm:text-4xl">
              {curSlide.kicker}
            </p>
          )}
          <h3 className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-[#EAE1D4]/85">
            {curSlide.title}
          </h3>
          {curSlide.caption && (
            <p className="mt-2 text-sm leading-relaxed text-[#EAE1D4]">
              {curSlide.caption}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Pichli tasveer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF7F2]/12 text-[#FAF7F2] ring-1 ring-[#FAF7F2]/20 transition-colors hover:bg-[#FAF7F2]/22"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            {onSlideClick && (
              <button
                type="button"
                onClick={() => onSlideClick(active, curSlide)}
                className="inline-flex items-center gap-2 rounded-full bg-[#FAF7F2]/12 px-5 py-2.5 text-xs font-medium text-[#FAF7F2] ring-1 ring-[#FAF7F2]/22 transition-colors hover:bg-[#FAF7F2]/22 sm:text-sm"
              >
                <Eye className="h-4 w-4" />
                {centerActionLabel}
              </button>
            )}

            {onOrderSlide && (
              <button
                type="button"
                onClick={() => onOrderSlide(active, curSlide)}
                className="inline-flex items-center gap-2 rounded-full bg-[#FAF7F2] px-6 py-2.5 text-xs font-medium text-[#4A1C24] transition-colors hover:bg-[#EAE1D4] sm:text-sm"
              >
                {orderActionLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Agli tasveer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF7F2]/12 text-[#FAF7F2] ring-1 ring-[#FAF7F2]/20 transition-colors hover:bg-[#FAF7F2]/22"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
