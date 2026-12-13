"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Pause,
  Play,
  ZoomIn,
  ZoomOut,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type GarmentKind = "tee" | "knit" | "hoodie" | "shirt" | "jacket" | "coat";

export interface RailGarment {
  id: string;
  /** Accessible name, caption and detail title. */
  name: string;
  description?: string;
  /** Built-in illustration, used when no image is supplied. */
  kind?: GarmentKind;
  /** Fabric colour of the illustration (any CSS colour). */
  color?: string;
  /** Trim colour for ribs, cords and buttons. */
  trim?: string;
  /** Front photo on a transparent 200:310 canvas. */
  image?: string;
  /** Back photo; the front photo is reused when omitted. */
  backImage?: string;
  /** Side-on photo shown while the piece rests on the rail. */
  sideImage?: string;
  /** Hanger silhouette style for tops/dresses vs bottoms vs saree mannequins. */
  hangerStyle?: "shoulder" | "clip" | "hook";
  /** Short hang-tag text such as a design code or price. */
  tag?: string;
  /** Short facts listed in the detail view. */
  details?: string[];
}

export interface ClothingRailHeroLabels {
  front: string;
  back: string;
  close: string;
  show: string;
}

export interface ClothingRailHeroProps extends Omit<React.ComponentProps<"section">, "onSelect"> {
  items: RailGarment[];
  eyebrow?: string;
  heading?: string;
  /** Shown under the rail while nothing is turned to the front. */
  caption?: string;
  /** Call to action rendered under the caption. */
  action?: React.ReactNode;
  /** Optional category switcher slot rendered above the rail. */
  categorySlot?: React.ReactNode;
  /** Callback when user picks a design to order/book. */
  onBookDesign?: (garment: RailGarment) => void;
  /** Turns the pieces to the front one by one until the visitor interacts. */
  autoplay?: boolean;
  /** Milliseconds each piece faces the front during autoplay. */
  interval?: number;
  /** Drawn hanger. Use "none" when your photos already include a hanger with its hook at the top. */
  hanger?: "wood" | "matte" | "none";
  labels?: ClothingRailHeroLabels;
  onOpenChange?: (index: number | null) => void;
}

const DEFAULT_LABELS: ClothingRailHeroLabels = {
  front: "Asli Look",
  back: "Qareeb Se",
  close: "Band Karein",
  show: "Tafseel Dekhein",
};

interface HangerSvgProps {
  variant: "wood" | "matte";
  styleKind?: "shoulder" | "clip" | "hook";
}

function HangerSvg({ variant, styleKind = "shoulder" }: HangerSvgProps) {
  const isWood = variant === "wood";
  const bodyFill = isWood ? "#7D4E32" : "#3B151C";
  const bodyStroke = isWood ? "#5A3520" : "#240C10";
  const hookStroke = isWood ? "#8E7037" : "#4A1C24";

  return (
    <svg
      viewBox="0 0 200 68"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-auto w-full select-none"
    >
      {/* Brass hook looping onto the rail rod */}
      <path
        d="M95,12 C95,5 106,5 106,12 C106,16 100,18 100,23"
        fill="none"
        stroke={hookStroke}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="100" cy="24" r="2.2" fill={hookStroke} />

      {styleKind === "hook" ? (
        <path
          d="M100,24 L100,32"
          fill="none"
          stroke={hookStroke}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ) : styleKind === "clip" ? (
        <g>
          {/* Wooden trouser bar with twin brass clips */}
          <rect
            x="48"
            y="26"
            width="104"
            height="7"
            rx="3.5"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="1.2"
          />
          <rect x="58" y="31" width="10" height="10" rx="2" fill={hookStroke} />
          <rect x="132" y="31" width="10" height="10" rx="2" fill={hookStroke} />
        </g>
      ) : (
        <g>
          {/* Sculpted wooden coat/kameez shoulders */}
          <path
            d="M100,25 C84,26 56,36 40,46 C36,48 37,54 42,54 C56,54 78,44 100,44 C122,44 144,54 158,54 C163,54 164,48 160,46 C144,36 116,26 100,25 Z"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="1.2"
          />
          <path
            d="M58,47 L142,47"
            stroke={bodyStroke}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      )}
    </svg>
  );
}

export function ClothingRailHero({
  items,
  eyebrow = "Our Suit",
  heading = "Hanger Par Dekhein Apni Pasand Ka Design",
  caption = "Kisi bhi kameez ya suit par click karein taake wo hanger par aage aaye aur aap uski mukammal silai detail dekh sakein.",
  action,
  categorySlot,
  onBookDesign,
  autoplay = true,
  interval = 3400,
  hanger = "wood",
  labels = DEFAULT_LABELS,
  onOpenChange,
  className,
  ...sectionProps
}: ClothingRailHeroProps) {
  const [activeIndex, setActiveIndex] = React.useState<number>(0);
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const [userPaused, setUserPaused] = React.useState<boolean>(false);
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);
  const [zoomed, setZoomed] = React.useState<boolean>(false);
  const [mounted, setMounted] = React.useState<boolean>(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Reset active garment gracefully when category items swap
  React.useEffect(() => {
    setActiveIndex(0);
    setHoveredIndex(null);
    setOpenIndex(null);
    setZoomed(false);
  }, [items]);

  React.useEffect(() => {
    onOpenChange?.(openIndex);
  }, [openIndex, onOpenChange]);

  React.useEffect(() => {
    if (!autoplay || userPaused || openIndex !== null || items.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [autoplay, userPaused, openIndex, items.length, interval]);

  React.useEffect(() => {
    if (openIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenIndex(null);
        setZoomed(false);
      } else if (e.key === "ArrowRight") {
        setOpenIndex((prev) => (prev === null ? 0 : (prev + 1) % items.length));
        setZoomed(false);
      } else if (e.key === "ArrowLeft") {
        setOpenIndex((prev) =>
          prev === null ? 0 : (prev - 1 + items.length) % items.length
        );
        setZoomed(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [openIndex, items.length]);

  const focusedItem = items[activeIndex] ?? items[0];
  const modalItem = openIndex !== null ? items[openIndex] : null;

  const handleGarmentClick = (index: number) => {
    setUserPaused(true);
    if (activeIndex === index) {
      setOpenIndex(index);
      setZoomed(false);
    } else {
      setActiveIndex(index);
    }
  };

  const stepActive = (delta: number) => {
    setUserPaused(true);
    setActiveIndex((prev) => (prev + delta + items.length) % items.length);
  };

  return (
    <section
      id="our-suit"
      className={cn(
        "relative w-full overflow-hidden bg-[#F3EDE3] py-16 text-[#241114] sm:py-20 lg:py-24",
        className
      )}
      {...sectionProps}
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-none bg-[#FAF7F2] px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#4A1C24] ring-1 ring-[#4A1C24]/15">
            {eyebrow}
          </span>
          <h2 className="mt-4 font-instrument-serif text-3xl font-normal tracking-tight text-[#4A1C24] sm:text-4xl md:text-5xl">
            {heading}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#5F4649] sm:text-base">
            {caption}
          </p>
        </div>

        {categorySlot && <div className="mt-8 flex justify-center">{categorySlot}</div>}

        {/* Desktop & Tablet 3D Boutique Hanger Rail */}
        <div className="relative mt-10 hidden md:block">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[#FAF7F2] px-6 pb-10 pt-10 ring-1 ring-[#4A1C24]/12 lg:px-10">
            {/* Wardrobe rail brackets & horizontal steel/walnut rod */}
            <div className="relative mx-auto h-3 w-full">
              <div className="absolute inset-x-2 top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-[#3A151B] shadow-sm" />
              <div className="absolute left-0 top-1/2 h-5 w-3 -translate-y-1/2 rounded-sm bg-[#8E7037]" />
              <div className="absolute right-0 top-1/2 h-5 w-3 -translate-y-1/2 rounded-sm bg-[#8E7037]" />
            </div>

            {/* Garments suspended cleanly inside the rail frame */}
            <div
              className="relative -mt-2 flex items-start justify-center px-2 pt-1"
              style={{ perspective: "1200px" }}
            >
              {items.map((item, index) => {
                const isActive = index === activeIndex;
                const isHovered = index === hoveredIndex;
                const offset = index - activeIndex;
                const hangerStyle =
                  item.hangerStyle ??
                  (item.id.startsWith("shalwar") ? "clip" : "shoulder");

                // Push neighbors cleanly aside within safe card padding
                let translateX = 0;
                if (!isActive) {
                  translateX = offset < 0 ? -14 : 14;
                }

                let rotateY = -60;
                if (isActive) {
                  rotateY = 0;
                } else if (isHovered) {
                  rotateY = -42;
                }

                const scale = isActive ? 1.12 : isHovered ? 0.98 : 0.92;
                const translateZ = isActive ? 60 : isHovered ? 10 : -14;
                const translateY = isActive ? 6 : isHovered ? 2 : 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleGarmentClick(index)}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    aria-label={`${item.name} ${isActive ? labels.show : ""}`}
                    aria-pressed={isActive}
                    className={cn(
                      "group relative mx-0.5 w-[112px] shrink-0 cursor-pointer select-none focus:outline-none lg:mx-1 lg:w-[138px] xl:w-[152px]",
                      isActive ? "z-30" : isHovered ? "z-20" : "z-10"
                    )}
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "center 8px",
                      transform: `translateX(${translateX}px) translateY(${translateY}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                      transition:
                        "transform 680ms cubic-bezier(0.22, 1, 0.36, 1), filter 450ms ease, opacity 450ms ease",
                    }}
                  >
                    <div className="relative aspect-[200/310] w-full">
                      {hanger !== "none" && (
                        <HangerSvg variant={hanger} styleKind={hangerStyle} />
                      )}
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          draggable={false}
                          className={cn(
                            "relative z-10 h-full w-full object-contain drop-shadow-[0_14px_18px_rgba(36,17,20,0.16)] transition-opacity duration-300",
                            isActive ? "opacity-100" : "opacity-95"
                          )}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile Interactive Horizontal Rail */}
        <div className="mt-8 md:hidden">
          <div className="rounded-2xl bg-[#FAF7F2] px-3 pb-6 pt-6 ring-1 ring-[#4A1C24]/12">
            <div className="mx-2 h-2 rounded-full bg-[#3A151B]" />
            <div
              className="-mt-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-2 pb-2 pt-1"
              style={{ perspective: "900px" }}
            >
              {items.map((item, index) => {
                const isActive = index === activeIndex;
                const hangerStyle =
                  item.hangerStyle ??
                  (item.id.startsWith("shalwar") ? "clip" : "shoulder");
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleGarmentClick(index)}
                    className={cn(
                      "relative w-[160px] shrink-0 snap-center cursor-pointer transition-transform duration-500 focus:outline-none",
                      isActive ? "scale-105" : "scale-95 opacity-80"
                    )}
                    style={{
                      transform: isActive
                        ? "rotateY(0deg) translateY(4px)"
                        : "rotateY(-28deg)",
                      transition: "transform 550ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    <div className="relative aspect-[200/310] w-full">
                      {hanger !== "none" && (
                        <HangerSvg variant={hanger} styleKind={hangerStyle} />
                      )}
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="relative z-10 h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(36,17,20,0.14)]"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Suit Control & Quick Info Card */}
        {focusedItem && (
          <div className="mx-auto mt-6 max-w-4xl rounded-2xl bg-[#FAF7F2] p-5 ring-1 ring-[#4A1C24]/15 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <h3 className="font-instrument-serif text-2xl text-[#4A1C24] sm:text-3xl">
                  {focusedItem.name}
                </h3>
                {focusedItem.description && (
                  <p className="mt-1 text-sm leading-relaxed text-[#5F4649]">
                    {focusedItem.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => stepActive(-1)}
                  aria-label="Pichla design"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3EDE3] text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepActive(1)}
                  aria-label="Agla design"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3EDE3] text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
                {autoplay && (
                  <button
                    type="button"
                    onClick={() => setUserPaused((p) => !p)}
                    aria-label={userPaused ? "Autoplay chalayein" : "Autoplay rokein"}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3EDE3] text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
                  >
                    {userPaused ? (
                      <Play className="h-4 w-4" />
                    ) : (
                      <Pause className="h-4 w-4" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setUserPaused(true);
                    setOpenIndex(activeIndex);
                    setZoomed(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#4A1C24] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F]"
                >
                  <Eye className="h-4 w-4" />
                  {labels.show}
                </button>
              </div>
            </div>
          </div>
        )}

        {action && <div className="mt-8 flex justify-center">{action}</div>}
      </div>

      {/* Garment Detail Inspection Lightbox */}
      {mounted &&
        modalItem &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={modalItem.name}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#241114]/70 p-4 backdrop-blur-[2px]"
            onClick={() => {
              setOpenIndex(null);
              setZoomed(false);
            }}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#FAF7F2] p-6 text-[#241114] ring-1 ring-[#4A1C24]/20 sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  setOpenIndex(null);
                  setZoomed(false);
                }}
                aria-label={labels.close}
                className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3EDE3] text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid gap-8 md:grid-cols-[260px_1fr] md:items-center">
                <div className="relative mx-auto w-full max-w-[260px] overflow-hidden rounded-2xl bg-[#F3EDE3] p-4 ring-1 ring-[#4A1C24]/12">
                  <div className="relative aspect-[200/310] w-full overflow-hidden">
                    <div
                      className="relative h-full w-full transition-transform duration-500 ease-out"
                      style={{
                        transform: zoomed ? "scale(1.38)" : "scale(1)",
                        transformOrigin: "center 32%",
                      }}
                    >
                      {hanger !== "none" && (
                        <HangerSvg
                          variant={hanger}
                          styleKind={
                            modalItem.hangerStyle ??
                            (modalItem.id.startsWith("shalwar")
                              ? "clip"
                              : "shoulder")
                          }
                        />
                      )}
                      {modalItem.image && (
                        <img
                          src={modalItem.image}
                          alt={modalItem.name}
                          className="relative z-10 h-full w-full object-contain"
                        />
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
                  >
                    {zoomed ? (
                      <>
                        <ZoomOut className="h-3.5 w-3.5" />
                        {labels.front}
                      </>
                    ) : (
                      <>
                        <ZoomIn className="h-3.5 w-3.5" />
                        {labels.back}
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <h3 className="font-instrument-serif text-3xl text-[#4A1C24] sm:text-4xl">
                    {modalItem.name}
                  </h3>
                  {modalItem.description && (
                    <p className="mt-3 text-sm leading-relaxed text-[#5F4649] sm:text-base">
                      {modalItem.description}
                    </p>
                  )}

                  {modalItem.details && modalItem.details.length > 0 && (
                    <ul className="mt-5 space-y-2.5 border-t border-[#4A1C24]/12 pt-5">
                      {modalItem.details.map((detail) => (
                        <li
                          key={detail}
                          className="flex items-start gap-2.5 text-sm text-[#43282C]"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4A1C24]" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    {onBookDesign && (
                      <button
                        type="button"
                        onClick={() => {
                          const selected = modalItem;
                          setOpenIndex(null);
                          setZoomed(false);
                          onBookDesign(selected);
                        }}
                        className="inline-flex items-center gap-2 rounded-full bg-[#4A1C24] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F]"
                      >
                        Is Design Ki Silai Book Karein
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setOpenIndex(null);
                        setZoomed(false);
                      }}
                      className="rounded-full bg-[#F3EDE3] px-5 py-3 text-sm font-medium text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
                    >
                      {labels.close}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}

export default ClothingRailHero;
