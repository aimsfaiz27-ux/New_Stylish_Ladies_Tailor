"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { createSculptedPlushMesh, type AnalyzedSilhouette } from "@/lib/plush-3d";

export type AssistantMood = "thinking" | "replying" | "idle";

export interface TailorAssistant3DProps {
  imageSrc?: string;
  mood?: AssistantMood;
  sizePx?: number;
  interactiveTilt?: boolean;
  enableGlobalDrag?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

const STAGE_PAD = 84;

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export const TailorAssistant3D: React.FC<TailorAssistant3DProps> = ({
  imageSrc = "/images/tailor-assistant.png",
  mood = "thinking",
  sizePx = 260,
  interactiveTilt = true,
  enableGlobalDrag = false,
  onClick,
  ariaLabel = "Tailor chat assistant kholein",
  className = "",
}) => {
  // Compact non-draggable mode (used inside chat modal header)
  if (!enableGlobalDrag) {
    return (
      <div
        className={`relative flex items-center justify-center ${className}`}
        style={{ width: sizePx, height: sizePx }}
      >
        <img
          src={imageSrc}
          alt={ariaLabel}
          draggable={false}
          className={`h-[90%] w-[90%] select-none object-contain ${
            mood === "replying" ? "animate-bounce" : ""
          }`}
        />
      </div>
    );
  }

  return (
    <InteractiveGlobal3DPlush
      imageSrc={imageSrc}
      sizePx={sizePx}
      interactiveTilt={interactiveTilt}
      onClick={onClick}
      ariaLabel={ariaLabel}
      className={className}
    />
  );
};

interface InteractiveGlobal3DPlushProps {
  imageSrc: string;
  sizePx: number;
  interactiveTilt: boolean;
  onClick?: () => void;
  ariaLabel: string;
  className: string;
}

const InteractiveGlobal3DPlush: React.FC<InteractiveGlobal3DPlushProps> = ({
  imageSrc,
  sizePx,
  interactiveTilt,
  onClick,
  ariaLabel,
  className,
}) => {
  const dockRef = React.useRef<HTMLDivElement | null>(null);
  const portalBoxRef = React.useRef<HTMLDivElement | null>(null);
  const hitboxRef = React.useRef<HTMLButtonElement | null>(null);
  const canvasHostRef = React.useRef<HTMLDivElement | null>(null);
  const onClickRef = React.useRef(onClick);
  onClickRef.current = onClick;

  const [mounted, setMounted] = React.useState(false);
  const [touchCursor, setTouchCursor] = React.useState<"default" | "grab" | "grabbing">("default");

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!mounted) return;
    const dock = dockRef.current;
    const portalBox = portalBoxRef.current;
    const hitbox = hitboxRef.current;
    const canvasHost = canvasHostRef.current;
    if (!dock || !portalBox || !hitbox || !canvasHost) return;

    const stagePx = sizePx + STAGE_PAD;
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
    gl.setSize(stagePx, stagePx, false);
    gl.setClearColor(0x000000, 0);
    gl.domElement.style.width = "100%";
    gl.domElement.style.height = "100%";
    gl.domElement.style.display = "block";
    gl.domElement.style.pointerEvents = "none";
    canvasHost.appendChild(gl.domElement);

    const scene = new THREE.Scene();
    const halfView = stagePx / 2;
    const cam = new THREE.OrthographicCamera(
      -halfView,
      halfView,
      halfView,
      -halfView,
      -1500,
      1500
    );
    cam.position.z = 800;

    // Floor contact shadow blob
    const blobTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const ctx = c.getContext("2d");
      if (ctx) {
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
        grad.addColorStop(0, "rgba(22,52,74,0.28)");
        grad.addColorStop(0.55, "rgba(22,52,74,0.10)");
        grad.addColorStop(1, "rgba(22,52,74,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
      }
      return new THREE.CanvasTexture(c);
    })();

    const floorShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: blobTex,
        transparent: true,
        depthWrite: false,
      })
    );
    floorShadow.position.set(0, -sizePx * 0.42, -500);
    floorShadow.scale.set(sizePx * 0.86, sizePx * 0.19, 1);
    scene.add(floorShadow);

    const uTime = { value: 0 };
    const uWind = { value: reduced ? 0 : 1 };
    const uSun = { value: new THREE.Vector3(0.45, 0.85, 0.9) };
    const uJolt = { value: 0 };
    const uStroke = { value: 0 };
    const uHand = { value: new THREE.Vector3(9, 9, 9) };
    const uTouch = { value: new THREE.Vector3(9, 9, 9) };
    const uTouchAmt = { value: 0 };
    const uTouchVel = { value: new THREE.Vector2(0, 0) };
    const uWobble = { value: 0 };
    const uRimColor = { value: new THREE.Vector3(0.82, 0.96, 1.0) };

    const outer = new THREE.Group();
    const inner = new THREE.Group();
    outer.add(inner);
    const plushScale = sizePx * 0.66;
    outer.scale.setScalar(plushScale);
    scene.add(outer);

    let silhouette: AnalyzedSilhouette | null = null;
    let alive = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!alive) return;
      const built = createSculptedPlushMesh(img, {
        furCount: 680,
        seedOffset: 73,
        segments: 52,
        size: 1.44,
        maxDepth: 0.36,
        strataLayers: 11,
        uniforms: {
          uTime,
          uWind,
          uSun,
          uJolt,
          uStroke,
          uHand,
          uTouch,
          uTouchAmt,
          uTouchVel,
          uWobble,
          uRimColor,
        },
      });
      silhouette = built.silhouette;
      inner.add(built.group);
      scheduleFrame();
    };
    img.src = imageSrc;

    // Document-space physics & tactile spring state
    const bodyRadius = sizePx * 0.45;
    const phy = {
      detached: false,
      dragging: false,
      moved: false,
      settled: true,
      docX: 0,
      docY: 0,
      vx: 0,
      vy: 0,
      rotZ: 0,
      vRotZ: 0,
      floorDocY: 0,
      grabOffsetX: 0,
      grabOffsetY: 0,
      downClientX: 0,
      downClientY: 0,
      lastClientX: 0,
      lastClientY: 0,
      lastMoveTime: 0,
      throwVx: 0,
      throwVy: 0,
      // Tactile 3D cursor springs
      overBody: false,
      hoverU: 0.5,
      hoverV: 0.5,
      hoverLocalX: 0,
      hoverLocalY: 0,
      touchTargetAmt: 0,
      touchCurVelX: 0,
      touchCurVelY: 0,
      tiltX: 0.08,
      tiltY: 0,
      vTiltX: 0,
      vTiltY: 0,
      spinY: 0,
      vSpinY: 0,
      sq: 0,
      vSq: 0,
      hopY: 0,
      hopVy: 0,
    };

    const dockVisibleRect = () => dock.getBoundingClientRect();

    const syncPortalPosition = (viewX: number, viewY: number) => {
      const left = Math.round(viewX - stagePx / 2);
      const top = Math.round(viewY - stagePx / 2);
      portalBox.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    };

    const currentViewCenter = () => {
      if (!phy.detached) {
        const r = dockVisibleRect();
        return {
          viewX: r.left + r.width / 2,
          viewY: r.top + r.height / 2,
        };
      }
      return {
        viewX: phy.docX - window.scrollX,
        viewY: phy.docY - window.scrollY,
      };
    };

    const isNearViewport = (viewY: number) =>
      viewY > -stagePx * 1.15 && viewY < window.innerHeight + stagePx * 1.15;

    let raf = 0;
    let lastNow = performance.now();

    const stepHop = (dt: number) => {
      if (phy.hopY <= 0 && Math.abs(phy.hopVy) < 1) {
        phy.hopY = 0;
        phy.hopVy = 0;
        return;
      }
      phy.hopVy -= 1850 * dt;
      phy.hopY += phy.hopVy * dt;
      if (phy.hopY <= 0) {
        phy.hopY = 0;
        if (phy.hopVy < -140) {
          phy.hopVy = -phy.hopVy * 0.36;
          phy.vSq -= 4.2;
          uJolt.value = Math.max(uJolt.value, 0.55);
          uWobble.value = Math.max(uWobble.value, 0.65);
        } else {
          phy.hopVy = 0;
        }
      }
    };

    const stepPhysics = (dt: number) => {
      stepHop(dt);
      const docW = Math.max(window.innerWidth, document.documentElement.scrollWidth);
      const docH = Math.max(window.innerHeight, document.documentElement.scrollHeight);

      if (!phy.detached) {
        const r = dockVisibleRect();
        phy.docX = r.left + r.width / 2 + window.scrollX;
        phy.docY = r.top + r.height / 2 + window.scrollY;
        return;
      }

      if (phy.dragging) {
        // Auto-scroll smoothly when dragging close to top or bottom edges so user can travel any section
        const edgeBand = 86;
        const speedMax = 880;
        if (phy.lastClientY < edgeBand && window.scrollY > 0) {
          const factor = 1 - Math.max(0, phy.lastClientY) / edgeBand;
          window.scrollBy(0, -speedMax * factor * dt);
        } else if (
          phy.lastClientY > window.innerHeight - edgeBand &&
          window.scrollY + window.innerHeight < docH
        ) {
          const factor =
            1 - Math.max(0, window.innerHeight - phy.lastClientY) / edgeBand;
          window.scrollBy(0, speedMax * factor * dt);
        }

        const targetDocX = clamp(
          phy.lastClientX + phy.grabOffsetX + window.scrollX,
          bodyRadius,
          docW - bodyRadius
        );
        const targetDocY = clamp(
          phy.lastClientY + phy.grabOffsetY + window.scrollY,
          bodyRadius + 10,
          docH - bodyRadius
        );
        phy.vx = (targetDocX - phy.docX) * 20;
        phy.vy = (targetDocY - phy.docY) * 20;
        phy.docX = targetDocX;
        phy.docY = targetDocY;
        phy.vRotZ += (clamp(-phy.throwVx * 0.00025, -0.45, 0.45) - phy.rotZ) * 14 * dt;
        phy.rotZ = clamp(phy.rotZ + phy.vRotZ * dt, -0.55, 0.55);
        phy.spinY = clamp(phy.spinY + clamp(phy.throwVx * 0.0014, -2.2, 2.2) * dt, -0.62, 0.62);
        phy.settled = false;
        return;
      }

      if (phy.settled) return;

      const bounceE = 0.52;
      const gravity = 1350;

      // Sub-step free flight + bouncy wall/floor collisions
      const subSteps = 3;
      const subDt = dt / subSteps;
      for (let s = 0; s < subSteps; s++) {
        phy.vy += gravity * subDt;
        phy.vx *= Math.exp(-0.75 * subDt);
        phy.docX += phy.vx * subDt;
        phy.docY += phy.vy * subDt;
        phy.rotZ += phy.vRotZ * subDt;
        phy.vRotZ *= Math.exp(-2.8 * subDt);

        const minX = window.scrollX + bodyRadius * 0.85;
        const maxX = Math.min(docW - bodyRadius, window.scrollX + window.innerWidth - bodyRadius * 0.85);
        if (phy.docX < minX) {
          phy.docX = minX;
          const impact = Math.min(1, Math.abs(phy.vx) / 1400);
          phy.vx = Math.abs(phy.vx) * bounceE;
          phy.vSq -= impact * 6;
          phy.vSpinY += impact * 7;
          uWobble.value = Math.max(uWobble.value, impact * 0.8);
        } else if (phy.docX > maxX) {
          phy.docX = maxX;
          const impact = Math.min(1, Math.abs(phy.vx) / 1400);
          phy.vx = -Math.abs(phy.vx) * bounceE;
          phy.vSq -= impact * 6;
          phy.vSpinY -= impact * 7;
          uWobble.value = Math.max(uWobble.value, impact * 0.8);
        }

        const ceilingDocY = Math.max(bodyRadius, window.scrollY + bodyRadius * 0.85);
        if (phy.docY < ceilingDocY) {
          phy.docY = ceilingDocY;
          phy.vy = Math.abs(phy.vy) * bounceE;
          phy.vSq -= 2.4;
          uWobble.value = Math.max(uWobble.value, 0.45);
        }

        const floorLimit = Math.min(docH - bodyRadius * 0.9, phy.floorDocY);
        if (phy.docY >= floorLimit) {
          phy.docY = floorLimit;
          if (phy.vy > 110) {
            const impact = Math.min(1, phy.vy / 1200);
            phy.vSq -= impact * 8.5;
            uJolt.value = Math.max(uJolt.value, impact * 0.9);
            uWobble.value = Math.max(uWobble.value, impact);
            phy.vRotZ -= (phy.vx / bodyRadius) * 0.35;
          }
          phy.vy = -phy.vy * bounceE;
          if (Math.abs(phy.vy) < 95) phy.vy = 0;
          phy.vx *= Math.exp(-5.2 * subDt);
          phy.vRotZ += (-phy.rotZ * 26 - phy.vRotZ * 6) * subDt;

          if (Math.abs(phy.vx) < 12 && Math.abs(phy.vy) < 12 && Math.abs(phy.rotZ) < 0.03) {
            phy.vx = 0;
            phy.vy = 0;
            phy.rotZ = 0;
            phy.vRotZ = 0;
            phy.settled = true;
          }
        }
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.033, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      uTime.value += dt;

      stepPhysics(dt);
      const { viewX, viewY } = currentViewCenter();
      const visible = isNearViewport(viewY);

      portalBox.style.visibility = visible ? "visible" : "hidden";
      if (!visible && !phy.dragging && (phy.settled || !phy.detached) && phy.hopY <= 0 && phy.hopVy === 0) {
        return;
      }

      syncPortalPosition(viewX, viewY);

      // Update tactile body-touch soft dent & spring wobble
      const desiredAmt = phy.dragging ? 0.55 : phy.overBody ? 1.0 : 0.0;
      uTouchAmt.value += (desiredAmt - uTouchAmt.value) * Math.min(1, 16 * dt);
      uTouch.value.set(phy.hoverLocalX, phy.hoverLocalY, 0.28);

      phy.touchCurVelX *= Math.pow(0.04, dt);
      phy.touchCurVelY *= Math.pow(0.04, dt);
      uTouchVel.value.set(
        clamp(phy.touchCurVelX, -0.55, 0.55),
        clamp(phy.touchCurVelY, -0.55, 0.55)
      );

      uWobble.value *= Math.pow(0.08, dt);
      uJolt.value *= Math.pow(0.04, dt);
      uStroke.value *= Math.pow(0.08, dt);

      // Smooth 3D orientation springs
      const targetTiltX = interactiveTilt
        ? phy.overBody
          ? 0.1 - phy.hoverLocalY * 0.34
          : 0.08
        : 0.08;
      const targetTiltY = interactiveTilt
        ? phy.overBody
          ? phy.hoverLocalX * 0.44
          : 0
        : 0;

      phy.vTiltX += ((targetTiltX - phy.tiltX) * 140 - phy.vTiltX * 13) * dt;
      phy.tiltX += phy.vTiltX * dt;

      phy.vTiltY += ((targetTiltY - phy.tiltY) * 140 - phy.vTiltY * 13) * dt;
      phy.tiltY += phy.vTiltY * dt;

      if (phy.dragging || !phy.settled || phy.hopY > 0) {
        phy.vSpinY *= Math.exp(-2.6 * dt);
        phy.vSpinY += (-phy.spinY * 14) * dt;
      } else {
        // Gentle idle float sway + spring back front-facing when settled
        const shortest = Math.atan2(Math.sin(phy.spinY), Math.cos(phy.spinY));
        phy.vSpinY += (-shortest * 36 - phy.vSpinY * 8) * dt;
      }
      phy.spinY = clamp(phy.spinY + phy.vSpinY * dt, -0.62, 0.62);

      const idleBreath = reduced ? 0 : Math.sin(uTime.value * 2.1) * 0.018;
      const idleRock = reduced ? 0 : Math.sin(uTime.value * 1.45) * 0.032;
      const targetSq = phy.dragging
        ? 0.05
        : phy.overBody
        ? -0.035
        : !phy.settled || phy.hopY > 0
        ? clamp(Math.abs(phy.vy || phy.hopVy) / 5500, 0, 0.14)
        : 0;

      phy.vSq += ((targetSq - phy.sq) * 210 - phy.vSq * 12) * dt;
      phy.sq += phy.vSq * dt;

      inner.rotation.x = phy.tiltX;
      inner.rotation.y = phy.tiltY + phy.spinY + (phy.overBody || phy.dragging || phy.hopY > 0 ? 0 : idleRock * 1.5);

      const scaleY = 1 + phy.sq + idleBreath;
      const scaleX = 1 - phy.sq * 0.55 - idleBreath * 0.5;
      outer.scale.set(plushScale * scaleX, plushScale * scaleY, plushScale);
      outer.rotation.z = phy.rotZ + (phy.overBody || phy.dragging ? 0 : idleRock * 0.5);

      const floatY = phy.overBody || phy.dragging || !phy.settled || phy.hopY > 0 || reduced ? 0 : Math.sin(uTime.value * 2.1) * 4;
      outer.position.set(0, floatY + phy.hopY, 0);

      // Dynamic floor shadow lifts cleanly while flying/hopping/dragging
      const liftRatio = clamp(
        (phy.detached && !phy.settled ? (phy.floorDocY - phy.docY) / 360 : phy.dragging ? 0.45 : 0) +
          phy.hopY / 160,
        0,
        1
      );
      const shadowOpacity = Math.max(0.15, 0.9 - liftRatio * 0.72);
      const shadowScale = 1 - liftRatio * 0.42;
      floorShadow.scale.set(sizePx * 0.86 * shadowScale, sizePx * 0.19 * shadowScale, 1);
      (floorShadow.material as THREE.MeshBasicMaterial).opacity = shadowOpacity;

      gl.render(scene, cam);
      raf = requestAnimationFrame(frame);
    };

    const scheduleFrame = () => {
      if (!alive || raf) return;
      lastNow = performance.now();
      raf = requestAnimationFrame(frame);
    };

    // Hitbox pointer interactions (hover soft body touch + full-page grab/throw)
    const updateHoverFromPointer = (clientX: number, clientY: number) => {
      const { viewX, viewY } = currentViewCenter();
      const dxPx = clientX - viewX;
      const dyPx = viewY - clientY; // +up
      const halfImgPx = (1.44 * plushScale) / 2;
      const u = clamp(0.5 + dxPx / (halfImgPx * 2), 0, 1);
      const v = clamp(0.5 + dyPx / (halfImgPx * 2), 0, 1);
      const localX = clamp((dxPx / halfImgPx) * 0.72, -0.72, 0.72);
      const localY = clamp((dyPx / halfImgPx) * 0.72, -0.72, 0.72);

      const now = performance.now();
      const dtMove = Math.max(8, now - phy.lastMoveTime) / 1000;
      const dvx = (clientX - phy.lastClientX) / dtMove;
      const dvy = (clientY - phy.lastClientY) / dtMove;

      const opaqueHit = silhouette
        ? silhouette.isBodyOpaqueAt(u, v) || Math.hypot(dxPx, dyPx) < bodyRadius * 0.55
        : Math.hypot(dxPx, dyPx) < bodyRadius;

      const justEntered = !phy.overBody && opaqueHit;
      phy.overBody = opaqueHit || phy.dragging;
      phy.hoverU = u;
      phy.hoverV = v;
      phy.hoverLocalX = localX;
      phy.hoverLocalY = localY;

      if (phy.overBody) {
        phy.touchCurVelX += clamp(dvx * 0.00035, -0.25, 0.25);
        phy.touchCurVelY += clamp(-dvy * 0.00035, -0.25, 0.25);
        const speed = Math.hypot(dvx, dvy);
        if (justEntered || speed > 360) {
          uWobble.value = Math.min(0.9, uWobble.value + (justEntered ? 0.48 : 0.14));
        }
        uHand.value.set(localX, localY, 0.35);
        uStroke.value = Math.min(1, uStroke.value + 0.16);
      }

      if (!phy.dragging) {
        setTouchCursor(phy.overBody ? "grab" : "default");
      }

      if (Math.hypot(dvx, dvy) < 4200) {
        phy.throwVx = phy.throwVx * 0.35 + dvx * 0.65;
        phy.throwVy = phy.throwVy * 0.35 + dvy * 0.65;
      }
      phy.lastClientX = clientX;
      phy.lastClientY = clientY;
      phy.lastMoveTime = now;
      scheduleFrame();
    };

    const onWindowPointerMove = (e: PointerEvent) => {
      if (phy.dragging) {
        if (Math.hypot(e.clientX - phy.downClientX, e.clientY - phy.downClientY) > 6) {
          phy.moved = true;
          phy.detached = true;
        }
        updateHoverFromPointer(e.clientX, e.clientY);
      }
    };

    const onWindowPointerUp = () => {
      if (!phy.dragging) return;
      phy.dragging = false;
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerUp);
      document.body.style.userSelect = "";
      setTouchCursor(phy.overBody ? "grab" : "default");

      if (!phy.moved) {
        if (onClickRef.current) {
          phy.vSq -= 4.2;
          uWobble.value = 0.72;
          onClickRef.current();
        } else {
          // Playful 3D hop + expressive tilt wobble on tap when no modal callback is attached
          phy.hopVy = 460;
          phy.vSpinY += (Math.random() > 0.5 ? 1 : -1) * 4.5;
          phy.vSq -= 4.8;
          uJolt.value = 0.75;
          uWobble.value = 0.95;
        }
      } else {
        const cap = 2600;
        let vx = phy.throwVx;
        let vy = phy.throwVy;
        const mag = Math.hypot(vx, vy);
        if (mag > cap) {
          vx *= cap / mag;
          vy *= cap / mag;
        }
        phy.vx = vx;
        phy.vy = vy;
        phy.settled = false;
        // Land gracefully on the bottom floor of whichever section/screen the user threw it into
        phy.floorDocY = Math.max(
          phy.docY + 20,
          window.scrollY + window.innerHeight - bodyRadius * 0.9 - 14
        );
        phy.vSpinY += clamp(vx * 0.0022, -2.8, 2.8);
        phy.vSq -= 2.5;
        uWobble.value = 0.75;
      }
      scheduleFrame();
    };

    const onHitboxPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      updateHoverFromPointer(e.clientX, e.clientY);
      const { viewX, viewY } = currentViewCenter();
      phy.dragging = true;
      phy.moved = false;
      phy.settled = false;
      phy.downClientX = e.clientX;
      phy.downClientY = e.clientY;
      phy.lastClientX = e.clientX;
      phy.lastClientY = e.clientY;
      phy.lastMoveTime = performance.now();
      phy.throwVx = 0;
      phy.throwVy = 0;
      phy.grabOffsetX = viewX - e.clientX;
      phy.grabOffsetY = viewY - e.clientY;
      phy.vSq -= 3.4;
      uWobble.value = 0.55;
      setTouchCursor("grabbing");
      document.body.style.userSelect = "none";
      window.addEventListener("pointermove", onWindowPointerMove);
      window.addEventListener("pointerup", onWindowPointerUp);
      window.addEventListener("pointercancel", onWindowPointerUp);
      scheduleFrame();
    };

    const onHitboxPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!phy.dragging) updateHoverFromPointer(e.clientX, e.clientY);
    };

    const onHitboxPointerLeave = () => {
      if (phy.dragging) return;
      phy.overBody = false;
      // Pop-back spring jiggle when cursor leaves plush body
      uWobble.value = Math.max(uWobble.value, 0.52);
      setTouchCursor("default");
      scheduleFrame();
    };

    const onHitboxKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onClickRef.current?.();
      }
    };

    const onScrollOrResize = () => {
      const { viewY } = currentViewCenter();
      if (isNearViewport(viewY) || phy.dragging || (phy.detached && !phy.settled)) {
        scheduleFrame();
      }
    };

    const io = new IntersectionObserver(
      () => onScrollOrResize(),
      { rootMargin: "320px 0px" }
    );
    io.observe(dock);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);

    // Attach DOM listeners for hitbox directly so React synthetic state & refs stay tight
    const handleDown = onHitboxPointerDown as unknown as EventListener;
    const handleMove = onHitboxPointerMove as unknown as EventListener;
    const handleLeave = onHitboxPointerLeave as unknown as EventListener;
    const handleKey = onHitboxKeyDown as unknown as EventListener;
    hitbox.addEventListener("pointerdown", handleDown);
    hitbox.addEventListener("pointermove", handleMove);
    hitbox.addEventListener("pointerleave", handleLeave);
    hitbox.addEventListener("keydown", handleKey);

    scheduleFrame();

    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerUp);
      hitbox.removeEventListener("pointerdown", handleDown);
      hitbox.removeEventListener("pointermove", handleMove);
      hitbox.removeEventListener("pointerleave", handleLeave);
      hitbox.removeEventListener("keydown", handleKey);
      document.body.style.userSelect = "";
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        const disposeMat = (m: THREE.Material) => {
          const sm = m as THREE.ShaderMaterial;
          if (sm.uniforms?.uMap?.value && typeof (sm.uniforms.uMap.value as THREE.Texture).dispose === "function") {
            (sm.uniforms.uMap.value as THREE.Texture).dispose();
          }
          m.dispose();
        };
        if (Array.isArray(mat)) mat.forEach(disposeMat);
        else if (mat) disposeMat(mat);
      });
      blobTex.dispose();
      gl.dispose();
      gl.forceContextLoss();
      gl.domElement.remove();
    };
  }, [mounted, imageSrc, sizePx, interactiveTilt]);

  const stagePx = sizePx + STAGE_PAD;
  const hitSize = Math.round(sizePx * 0.9);

  return (
    <>
      <div
        ref={dockRef}
        className={`relative flex items-center justify-center ${className}`}
        style={{ width: sizePx, height: sizePx }}
        aria-hidden="true"
      />

      {mounted &&
        createPortal(
          <div
            ref={portalBoxRef}
            className="pointer-events-none fixed left-0 top-0 z-40"
            style={{
              width: stagePx,
              height: stagePx,
              willChange: "transform",
            }}
          >
            <div
              ref={canvasHostRef}
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
            />
            <button
              ref={hitboxRef}
              type="button"
              aria-label={ariaLabel}
              className="pointer-events-auto absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4AA8DD]"
              style={{
                width: hitSize,
                height: hitSize,
                touchAction: "none",
                cursor: touchCursor,
              }}
            />
          </div>,
          document.body
        )}
    </>
  );
};

export default TailorAssistant3D;
