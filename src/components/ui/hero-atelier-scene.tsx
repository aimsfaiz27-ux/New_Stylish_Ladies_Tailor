"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Move, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StudioItemConfig {
  id: string;
  name: string;
  subtitle: string;
  kind: "mannequin" | "furniture";
  frontImage: string;
  backImage?: string;
  /** Initial X center position in % of room width (0..100). */
  initX: number;
  /** Initial bottom/feet position in % of room height (0..100). */
  initFloorY: number;
  /** Visual height as % of the 16:9 stage height at initFloorY. */
  heightPct: number;
  /** Floor bounds [minFloorY, maxFloorY] so objects stay grounded on the concrete floor. */
  minFloorY?: number;
  maxFloorY?: number;
}

interface StudioItemRuntime {
  targetX: number;
  targetY: number;
  targetAngle: number;
  curX: number;
  curY: number;
  curAngle: number;
  lift: number;
  targetLift: number;
}

const STUDIO_ITEMS: StudioItemConfig[] = [
  // Mid-row mannequins (matching Hero.webp positions)
  {
    id: "yellow-suit",
    name: "Mustard Yellow Suit",
    subtitle: "Embroidered kurta salwar",
    kind: "mannequin",
    frontImage: "/Hero/items/yellow-front.png",
    initX: 20.6,
    initFloorY: 80.5,
    heightPct: 43,
  },
  {
    id: "maroon-suit",
    name: "Maroon Anarkali Suit",
    subtitle: "Burgundy gold embroidered frock",
    kind: "mannequin",
    frontImage: "/Hero/items/maroon-front.png",
    initX: 24.8,
    initFloorY: 77.2,
    heightPct: 39,
  },
  {
    id: "green-saree",
    name: "Olive Green Silk Saree",
    subtitle: "Zari border banarasi drape",
    kind: "mannequin",
    frontImage: "/Hero/items/green-saree-front.png",
    initX: 35.3,
    initFloorY: 74.8,
    heightPct: 38,
  },
  {
    id: "lavender-suit",
    name: "Lavender Palazzo Suit",
    subtitle: "Resham embroidery kurti set",
    kind: "mannequin",
    frontImage: "/Hero/items/lavender-front.png",
    initX: 40.8,
    initFloorY: 76.2,
    heightPct: 41,
  },
  {
    id: "pink-maxi",
    name: "Dusty Pink Net Maxi",
    subtitle: "Floral embroidered bridal gown",
    kind: "mannequin",
    frontImage: "/Hero/items/pink-maxi-front.png",
    initX: 46.2,
    initFloorY: 75.5,
    heightPct: 42,
  },
  {
    id: "peach-suit",
    name: "Soft Peach Kurta Suit",
    subtitle: "Everyday formal embroidered suit",
    kind: "mannequin",
    frontImage: "/Hero/items/peach-front.png",
    initX: 62.5,
    initFloorY: 75.5,
    heightPct: 40,
  },

  // Primary foreground studio mannequins (full front + real back 360 views)
  {
    id: "cream-left",
    name: "Cream Embroidered Suit",
    subtitle: "Handwork kurta patiala salwar",
    kind: "mannequin",
    frontImage: "/Hero/items/cream-left-front.png",
    backImage: "/Hero/items/cream-left-back.png",
    initX: 13.6,
    initFloorY: 92.2,
    heightPct: 57,
  },
  {
    id: "emerald-center",
    name: "Emerald Gharara Suit",
    subtitle: "Sabz gold booti bridal gharara",
    kind: "mannequin",
    frontImage: "/Hero/items/emerald-center-front.png",
    backImage: "/Hero/items/emerald-center-back.png",
    initX: 52.5,
    initFloorY: 79.5,
    heightPct: 46,
  },
  {
    id: "teal-maxi",
    name: "Royal Teal Maxi",
    subtitle: "Gold embroidered anarkali maxi",
    kind: "mannequin",
    frontImage: "/Hero/items/teal-maxi-front.png",
    backImage: "/Hero/items/teal-maxi-back.png",
    initX: 74.2,
    initFloorY: 89.2,
    heightPct: 55,
  },
  {
    id: "ivory-right",
    name: "Ivory Chikankari Suit",
    subtitle: "Safed scalloped dupatta suit",
    kind: "mannequin",
    frontImage: "/Hero/items/ivory-right-front.png",
    backImage: "/Hero/items/ivory-right-back.png",
    initX: 87.2,
    initFloorY: 91.6,
    heightPct: 55,
  },
];

function createInitialRuntime(): Record<string, StudioItemRuntime> {
  const map: Record<string, StudioItemRuntime> = {};
  for (const item of STUDIO_ITEMS) {
    map[item.id] = {
      targetX: item.initX,
      targetY: item.initFloorY,
      targetAngle: 0,
      curX: item.initX,
      curY: item.initFloorY,
      curAngle: 0,
      lift: 0,
      targetLift: 0,
    };
  }
  return map;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function normalizeDeg(deg: number) {
  return ((deg % 360) + 360) % 360;
}

/** Perspective scale factor relative to the item's resting depth on the studio floor. */
function computeDepthScale(floorY: number, initFloorY: number) {
  const depthFactor = (y: number) => 0.72 + ((clamp(y, 68, 96) - 68) / (96 - 68)) * 0.44;
  return depthFactor(floorY) / depthFactor(initFloorY);
}

interface DragSession {
  id: string;
  mode: "move" | "rotate";
  startClientX: number;
  startClientY: number;
  startTargetX: number;
  startTargetY: number;
  startAngle: number;
  stageWidth: number;
  stageHeight: number;
}

export const HeroAtelierScene: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const runtimeRef = useRef<Record<string, StudioItemRuntime>>(createInitialRuntime());
  const dragRef = useRef<DragSession | null>(null);

  const [selectedId, setSelectedId] = useState<string>("emerald-center");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [interactionMode, setInteractionMode] = useState<"move" | "rotate">("move");
  const [autoSpinId, setAutoSpinId] = useState<string | null>(null);
  const [, setTick] = useState<number>(0);

  const autoSpinIdRef = useRef<string | null>(null);
  autoSpinIdRef.current = autoSpinId;

  // Smooth spring physics animation loop (60fps silky motion)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const factor = 1 - Math.exp(-13.5 * dt);
      const rotFactor = 1 - Math.exp(-15 * dt);

      let anyMoving = false;
      const state = runtimeRef.current;

      for (const item of STUDIO_ITEMS) {
        const st = state[item.id];
        if (autoSpinIdRef.current === item.id) {
          st.targetAngle += dt * 78;
          anyMoving = true;
        }

        const dx = st.targetX - st.curX;
        const dy = st.targetY - st.curY;
        const da = st.targetAngle - st.curAngle;
        const dl = st.targetLift - st.lift;

        if (
          Math.abs(dx) > 0.008 ||
          Math.abs(dy) > 0.008 ||
          Math.abs(da) > 0.05 ||
          Math.abs(dl) > 0.05
        ) {
          st.curX += dx * factor;
          st.curY += dy * factor;
          st.curAngle += da * rotFactor;
          st.lift += dl * factor;
          anyMoving = true;
        } else {
          st.curX = st.targetX;
          st.curY = st.targetY;
          st.curAngle = st.targetAngle;
          st.lift = st.targetLift;
        }
      }

      if (anyMoving) {
        setTick((t) => (t + 1) & 0xffff);
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const startDrag = useCallback(
    (
      e: React.PointerEvent,
      item: StudioItemConfig,
      forcedMode?: "move" | "rotate"
    ) => {
      e.preventDefault();
      e.stopPropagation();
      const stage = stageRef.current;
      if (!stage) return;

      const rect = stage.getBoundingClientRect();
      const st = runtimeRef.current[item.id];
      const mode: "move" | "rotate" =
        forcedMode ??
        (e.shiftKey || e.button === 2 ? "rotate" : interactionMode);

      if (autoSpinIdRef.current === item.id) {
        setAutoSpinId(null);
      }

      setSelectedId(item.id);
      setActiveDragId(item.id);
      st.targetLift = mode === "move" ? 10 : 4;

      dragRef.current = {
        id: item.id,
        mode,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startTargetX: st.targetX,
        startTargetY: st.targetY,
        startAngle: st.targetAngle,
        stageWidth: rect.width,
        stageHeight: rect.height,
      };
    },
    [interactionMode]
  );

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;

      const st = runtimeRef.current[drag.id];
      const dxPx = e.clientX - drag.startClientX;
      const dyPx = e.clientY - drag.startClientY;

      if (drag.mode === "rotate") {
        // Horizontal drag smoothly rotates full 360+ degrees
        const degPerPx = 360 / Math.max(220, drag.stageWidth * 0.24);
        st.targetAngle = drag.startAngle + dxPx * degPerPx;
      } else {
        const dxPct = (dxPx / drag.stageWidth) * 100;
        const dyPct = (dyPx / drag.stageHeight) * 100;
        st.targetX = clamp(drag.startTargetX + dxPct, 6, 94);
        st.targetY = clamp(drag.startTargetY + dyPct, 70, 96.5);
      }
    };

    const handlePointerUp = () => {
      const drag = dragRef.current;
      if (!drag) return;
      runtimeRef.current[drag.id].targetLift = 0;
      dragRef.current = null;
      setActiveDragId(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  const handleResetAll = () => {
    setAutoSpinId(null);
    const state = runtimeRef.current;
    for (const item of STUDIO_ITEMS) {
      state[item.id].targetX = item.initX;
      state[item.id].targetY = item.initFloorY;
      state[item.id].targetAngle = 0;
      state[item.id].targetLift = 0;
    }
    setTick((t) => t + 1);
  };

  const selectedItem =
    STUDIO_ITEMS.find((item) => item.id === selectedId) ?? STUDIO_ITEMS[0];
  const selectedRuntime = runtimeRef.current[selectedItem.id];
  const selectedDisplayAngle = Math.round(normalizeDeg(selectedRuntime.curAngle));

  const setSelectedAngle = (deg: number) => {
    setAutoSpinId(null);
    const st = runtimeRef.current[selectedItem.id];
    const currentCycles = Math.floor(st.targetAngle / 360) * 360;
    st.targetAngle = currentCycles + deg;
    setTick((t) => t + 1);
  };

  const nudgeSelectedRotation = (deltaDeg: number) => {
    setAutoSpinId(null);
    runtimeRef.current[selectedItem.id].targetAngle += deltaDeg;
    setTick((t) => t + 1);
  };

  const toggleAutoSpin = () => {
    setAutoSpinId((prev) => (prev === selectedItem.id ? null : selectedItem.id));
  };

  return (
    <div className="w-full bg-[#FAF7F2]">
      {/* 16:9 Interactive Atelier Room Canvas (clean photo with zero overlaid text clutter) */}
      <div className="mx-auto max-w-[1520px] px-0 sm:px-4 lg:px-6">
        <div
          ref={stageRef}
          onContextMenu={(e) => e.preventDefault()}
          className="relative aspect-[16/9] w-full select-none overflow-hidden bg-[#EAE2D6] sm:rounded-3xl sm:ring-1 sm:ring-[#4A1C24]/15"
        >
          {/* Empty Seamless Studio Backdrop */}
          <img
            src="/Hero/room-clean.webp"
            alt="New Stylish Ladies Tailor Atelier"
            draggable={false}
            className="pointer-events-none h-full w-full object-cover"
          />

          {/* Movable & 360-Rotatable Dummies, Silai Machine & Cutting Table */}
          {STUDIO_ITEMS.map((item) => {
            const st = runtimeRef.current[item.id];
            const isSelected = selectedId === item.id;
            const isHovered = hoveredId === item.id;
            const isDragging = activeDragId === item.id;

            const depthScale = computeDepthScale(st.curY, item.initFloorY);
            const normAngle = normalizeDeg(st.curAngle);
            const rad = (st.curAngle * Math.PI) / 180;
            const cosA = Math.cos(rad);
            const sinA = Math.sin(rad);
            const absCos = Math.abs(cosA);

            // Non-collapsing volumetric width across 90 / 270 degree side passes
            const minSideScale = item.kind === "furniture" ? 0.56 : 0.44;
            const widthScale =
              minSideScale + (1 - minSideScale) * Math.pow(absCos, 0.78);

            // Smooth cross-dissolve between real Front and real Back views in side zone
            let backBlend = 0;
            if (cosA < 0.22) {
              backBlend = clamp((0.22 - cosA) / 0.44, 0, 1);
            }
            const frontOpacity = 1 - backBlend;

            // Gentle 3D yaw angle tilt to accentuate turn depth without flattening to 0
            const yawTilt = Math.max(-24, Math.min(24, sinA * 24));

            // Natural depth Z sorting by floor Y position
            const zIndex = isDragging
              ? 600
              : Math.round(st.curY * 10) + (isSelected ? 5 : 0);

            const shadowScale = 1 - st.lift * 0.012;
            const shadowOpacity = Math.max(0.18, 0.38 - st.lift * 0.014);

            return (
              <div
                key={item.id}
                onPointerDown={(e) => startDrag(e, item)}
                onPointerEnter={() => setHoveredId(item.id)}
                onPointerLeave={() =>
                  setHoveredId((prev) => (prev === item.id ? null : prev))
                }
                role="button"
                tabIndex={0}
                aria-label={`${item.name} ${item.subtitle}`}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    setSelectedId(item.id);
                    runtimeRef.current[item.id].targetAngle -= 30;
                  } else if (e.key === "ArrowRight") {
                    e.preventDefault();
                    setSelectedId(item.id);
                    runtimeRef.current[item.id].targetAngle += 30;
                  }
                }}
                className={cn(
                  "group absolute touch-none focus:outline-none",
                  isDragging
                    ? "cursor-grabbing"
                    : interactionMode === "rotate"
                    ? "cursor-ew-resize"
                    : "cursor-grab"
                )}
                style={{
                  left: `${st.curX}%`,
                  top: `${st.curY}%`,
                  height: `${item.heightPct}%`,
                  zIndex,
                  transform: `translate(-50%, -100%) translateY(${-st.lift}px) scale(${depthScale})`,
                  transformOrigin: "center bottom",
                }}
              >
                {/* Grounded Dynamic Floor Contact Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[2.5%] left-1/2 h-[7%] w-[78%] -translate-x-1/2 rounded-full blur-[6px]"
                  style={{
                    backgroundColor: `rgba(36, 17, 20, ${shadowOpacity})`,
                    transform: `translateY(${st.lift * 0.85}px) scale(${shadowScale})`,
                  }}
                />

                {/* 360-Degree Brass Turntable Ring & Grab Handle on Hover / Select */}
                {(isSelected || isHovered || isDragging) && (
                  <div
                    onPointerDown={(e) => startDrag(e, item, "rotate")}
                    title="Pakar kar 360 ghumayein"
                    className={cn(
                      "absolute -bottom-[5%] left-1/2 z-20 flex h-[11%] min-h-[20px] w-[112%] min-w-[78px] -translate-x-1/2 cursor-ew-resize items-center justify-center rounded-full border transition-opacity duration-200",
                      isSelected
                        ? "border-[#4A1C24]/55 bg-[#FAF7F2]/45 opacity-100"
                        : "border-[#9A7B3E]/45 bg-[#FAF7F2]/25 opacity-80"
                    )}
                    style={{
                      transform: `perspective(420px) rotateX(62deg) rotateZ(${st.curAngle}deg)`,
                    }}
                  >
                    <span className="h-2.5 w-2.5 -translate-y-[1px] rounded-full bg-[#4A1C24] ring-2 ring-[#FAF7F2]" />
                  </div>
                )}

                {/* 3D Volumetric Sprite Wrapper */}
                <div
                  className="relative h-full w-auto"
                  style={{
                    perspective: "900px",
                    transform: `rotateY(${yawTilt}deg) scaleX(${widthScale})`,
                    transformOrigin: "center center",
                  }}
                >
                  {/* Front Layer */}
                  <img
                    src={item.frontImage}
                    alt={item.name}
                    draggable={false}
                    className={cn(
                      "pointer-events-none h-full w-auto max-w-none object-contain object-bottom transition-[filter] duration-200",
                      isDragging || isHovered
                        ? "drop-shadow-[0_14px_22px_rgba(36,17,20,0.28)]"
                        : "drop-shadow-[0_8px_14px_rgba(36,17,20,0.18)]"
                    )}
                    style={{
                      opacity: item.backImage ? frontOpacity : 1,
                      filter:
                        !item.backImage && cosA < 0
                          ? `brightness(${0.86 + Math.abs(cosA) * 0.08}) contrast(1.04)`
                          : undefined,
                      transform:
                        !item.backImage && cosA < 0 ? "scaleX(-1)" : undefined,
                    }}
                  />

                  {/* Real Back View Layer (for primary 6 pieces) */}
                  {item.backImage && backBlend > 0.01 && (
                    <img
                      src={item.backImage}
                      alt={`${item.name} back view`}
                      draggable={false}
                      className="pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-[0_10px_18px_rgba(36,17,20,0.22)]"
                      style={{
                        opacity: backBlend,
                      }}
                    />
                  )}

                  {/* Subtle Window Rim Lighting Shading during 360 Turn */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-xl mix-blend-multiply"
                    style={{
                      opacity: Math.abs(sinA) * 0.24,
                      background:
                        sinA >= 0
                          ? "linear-gradient(90deg, rgba(36,17,20,0.35) 0%, transparent 55%)"
                          : "linear-gradient(270deg, rgba(36,17,20,0.35) 0%, transparent 55%)",
                    }}
                  />
                </div>

                {/* Tiny Degree Badge while actively spinning */}
                {isDragging && dragRef.current?.mode === "rotate" && (
                  <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-full bg-[#4A1C24] px-2.5 py-0.5 text-[11px] font-medium text-[#FAF7F2] shadow-sm">
                    {Math.round(normAngle)}°
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Slim Unobtrusive Atelier Control Bar Below Image (zero clutter over Hero photo) */}
      <div className="mx-auto max-w-[1520px] px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-3 rounded-2xl bg-[#F3EDE3] px-4 py-3 ring-1 ring-[#4A1C24]/15 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full bg-[#4A1C24] px-3 py-1 text-xs font-medium text-[#FAF7F2]">
              {selectedItem.name}
            </span>
            <p className="text-xs text-[#5F4649] sm:text-sm">
              Kisi bhi dummy ko pakar kar aage peechay move karein ya 360 ghumayein.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Drag Mode Switcher: Move vs Rotate 360 */}
            <div className="inline-flex rounded-full bg-[#FAF7F2] p-1 ring-1 ring-[#4A1C24]/15">
              <button
                type="button"
                onClick={() => setInteractionMode("move")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  interactionMode === "move"
                    ? "bg-[#4A1C24] text-[#FAF7F2]"
                    : "text-[#43282C] hover:text-[#4A1C24]"
                )}
              >
                <Move className="h-3.5 w-3.5" />
                Move Karein
              </button>
              <button
                type="button"
                onClick={() => setInteractionMode("rotate")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  interactionMode === "rotate"
                    ? "bg-[#4A1C24] text-[#FAF7F2]"
                    : "text-[#43282C] hover:text-[#4A1C24]"
                )}
              >
                <RotateCw className="h-3.5 w-3.5" />
                360 Ghumayein
              </button>
            </div>

            {/* Smooth 360 Turntable Slider */}
            <div className="flex items-center gap-2 rounded-full bg-[#FAF7F2] px-3 py-1.5 ring-1 ring-[#4A1C24]/15">
              <span className="text-[11px] font-medium text-[#664C50]">
                {selectedDisplayAngle}°
              </span>
              <input
                type="range"
                min={0}
                max={360}
                value={selectedDisplayAngle}
                onChange={(e) => setSelectedAngle(Number(e.target.value))}
                aria-label="360 degree rotation"
                className="h-1.5 w-24 cursor-pointer accent-[#4A1C24] sm:w-28"
              />
              <button
                type="button"
                onClick={() => nudgeSelectedRotation(90)}
                title="90 degree turn"
                className="rounded-full bg-[#F3EDE3] px-2 py-0.5 text-[11px] font-medium text-[#4A1C24] transition-colors hover:bg-[#EAE1D4]"
              >
                90°
              </button>
            </div>

            {/* Smooth Continuous 360 Spin Preview */}
            <button
              type="button"
              onClick={toggleAutoSpin}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium ring-1 transition-colors",
                autoSpinId === selectedItem.id
                  ? "bg-[#4A1C24] text-[#FAF7F2] ring-[#4A1C24]"
                  : "bg-[#FAF7F2] text-[#4A1C24] ring-[#4A1C24]/20 hover:bg-[#EAE1D4]"
              )}
            >
              {autoSpinId === selectedItem.id ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Rokein
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Auto 360
                </>
              )}
            </button>

            {/* Reset Room Layout */}
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-medium text-[#4A1C24] ring-1 ring-[#4A1C24]/20 transition-colors hover:bg-[#4A1C24] hover:text-[#FAF7F2]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroAtelierScene;
