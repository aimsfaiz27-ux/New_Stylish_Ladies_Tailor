import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Eye,
  Repeat,
  Search,
  X,
} from "lucide-react";
import {
  ALL_CATALOG_ITEMS,
  FULL_CATALOG_CATEGORIES,
  type CatalogItem,
  type GarmentCategoryKey,
} from "@/data/garments";
import { Footer } from "@/components/Footer";
import { cn } from "@/lib/utils";

interface CollectionPageProps {
  initialCategory?: GarmentCategoryKey | "all";
  onBackHome: () => void;
  onBookDesign: (designName: string) => void;
}

interface CatalogCardProps {
  item: CatalogItem;
  onInspect: (item: CatalogItem) => void;
  onBook: (item: CatalogItem) => void;
}

const CatalogCard: React.FC<CatalogCardProps> = ({ item, onInspect, onBook }) => {
  const [touchFlipped, setTouchFlipped] = useState(false);
  const hasModelSwap = Boolean(item.hoverImage);

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-3xl bg-[#FAF7F2] p-3.5 ring-1 ring-[#4A1C24]/14 transition-shadow duration-300 hover:shadow-[0_18px_38px_rgba(74,28,36,0.09)] sm:p-4">
      <div>
        <div
          onClick={() => onInspect(item)}
          className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-2xl bg-[#F3EDE3] ring-1 ring-[#4A1C24]/10"
        >
          {/* Subtle top badge only for Saree hover look */}
          {hasModelSwap && (
            <span
              className={cn(
                "absolute left-3 top-3 z-20 rounded-none px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors duration-300",
                "bg-[#FAF7F2]/95 text-[#4A1C24] ring-1 ring-[#4A1C24]/15 group-hover:bg-[#4A1C24] group-hover:text-[#FAF7F2]"
              )}
            >
              <span className={touchFlipped ? "hidden" : "inline group-hover:hidden"}>
                Outfit
              </span>
              <span className={touchFlipped ? "inline" : "hidden group-hover:inline"}>
                Model Look
              </span>
            </span>
          )}

          {/* Touch-friendly flip button for Saree Outfit <-> Model preview */}
          {hasModelSwap && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setTouchFlipped((f) => !f);
              }}
              aria-label="Outfit ya Model look badlein"
              className="absolute right-3 top-3 z-20 inline-flex items-center gap-1 rounded-full bg-[#FAF7F2]/95 px-2.5 py-1 text-[10px] font-medium text-[#4A1C24] ring-1 ring-[#4A1C24]/18 transition-colors hover:bg-[#4A1C24] hover:text-[#FAF7F2]"
            >
              <Repeat className="h-3 w-3" />
              <span>{touchFlipped ? "Outfit" : "Model"}</span>
            </button>
          )}

          {/* Primary Photo (Outfit flat-lay for Saree / Studio front for Kameez etc.) */}
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className={cn(
              "h-full w-full object-contain p-3 transition-all duration-500 ease-out",
              hasModelSwap
                ? touchFlipped
                  ? "scale-95 opacity-0"
                  : "opacity-100 group-hover:scale-95 group-hover:opacity-0"
                : "group-hover:scale-105"
            )}
          />

          {/* Secondary Hover Model Photo (for Sarees) */}
          {hasModelSwap && item.hoverImage && (
            <img
              src={item.hoverImage}
              alt={`${item.name} model look`}
              loading="lazy"
              className={cn(
                "absolute inset-0 h-full w-full object-contain p-2 transition-all duration-500 ease-out",
                touchFlipped
                  ? "scale-105 opacity-100"
                  : "scale-95 opacity-0 group-hover:scale-105 group-hover:opacity-100"
              )}
            />
          )}
        </div>

        <div className="mt-4 px-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#664C50]">
              {item.category}
            </span>
            {hasModelSwap && (
              <span className="text-[10px] font-medium text-[#9A7B3E]">
                Hover Par Model
              </span>
            )}
          </div>

          <h3 className="mt-1 font-instrument-serif text-2xl leading-snug text-[#4A1C24]">
            {item.name}
          </h3>
          {item.description && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5F4649] sm:text-sm">
              {item.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 px-1">
        <button
          type="button"
          onClick={() => onInspect(item)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#F3EDE3] px-3 py-2.5 text-xs font-medium text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
        >
          <Eye className="h-3.5 w-3.5" />
          Tafseel
        </button>
        <button
          type="button"
          onClick={() => onBook(item)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#4A1C24] px-3 py-2.5 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F]"
        >
          Book Karein
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
};

export const CollectionPage: React.FC<CollectionPageProps> = ({
  initialCategory = "all",
  onBackHome,
  onBookDesign,
}) => {
  const [activeCat, setActiveCat] = useState<GarmentCategoryKey | "all">(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalItem, setModalItem] = useState<CatalogItem | null>(null);
  const [modalShowModel, setModalShowModel] = useState(false);

  useEffect(() => {
    setActiveCat(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  useEffect(() => {
    if (!modalItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalItem]);

  const filteredItems = useMemo(() => {
    const base =
      activeCat === "all"
        ? ALL_CATALOG_ITEMS
        : FULL_CATALOG_CATEGORIES.find((c) => c.key === activeCat)?.items ?? [];

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.description ?? "").toLowerCase().includes(q) ||
        (item.tag ?? "").toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [activeCat, searchQuery]);

  const activeCategoryMeta =
    activeCat === "all"
      ? null
      : FULL_CATALOG_CATEGORIES.find((c) => c.key === activeCat) ?? null;

  const openModal = (item: CatalogItem) => {
    setModalShowModel(false);
    setModalItem(item);
  };

  const handleBookFromModal = (item: CatalogItem) => {
    setModalItem(null);
    onBookDesign(item.name);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#241114]">
      {/* Sticky Top Boutique Header */}
      <header className="sticky top-0 z-30 border-b border-[#4A1C24]/12 bg-[#FAF7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-3 rounded-xl text-left transition-opacity hover:opacity-85"
          >
            <img
              src="/images/logo-mark.png"
              alt="New Stylish Ladies Tailor"
              className="h-11 w-auto object-contain"
            />
            <div className="flex flex-col leading-tight">
              <span className="font-instrument-serif text-xl tracking-wide text-[#4A1C24]">
                New Stylish
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#664C50]">
                Ladies Tailor
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 rounded-full bg-[#F3EDE3] px-4 py-2 text-xs font-medium text-[#4A1C24] ring-1 ring-[#4A1C24]/18 transition-colors hover:bg-[#EAE1D4] sm:px-5 sm:py-2.5 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </button>
            <button
              type="button"
              onClick={() => onBookDesign("Custom Design Inquiry")}
              className="hidden items-center gap-2 rounded-full bg-[#4A1C24] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F] sm:inline-flex"
            >
              Suit Book Karein
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Catalog Hero Intro */}
      <section className="border-b border-[#4A1C24]/12 bg-[#F3EDE3] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-none bg-[#FAF7F2] px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#4A1C24] ring-1 ring-[#4A1C24]/15">
              Full Collection
            </span>
            <h1 className="mt-4 font-instrument-serif text-4xl font-normal tracking-tight text-[#4A1C24] sm:text-5xl md:text-6xl">
              Mukammal Suits Kameez Aur Saree Gallery
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5F4649] sm:text-base">
              {activeCategoryMeta
                ? activeCategoryMeta.romanSubtitle
                : "Har qism ke ladies suits saree maxi shalwar aur dupatta ke asal designs. Saree cards par cursor rakh kar model drape dekhein."}
            </p>
          </div>

          {/* Category Filter Pills + Search */}
          <div className="mt-9 flex flex-col items-center justify-between gap-4 lg:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-[#FAF7F2] p-1.5 ring-1 ring-[#4A1C24]/15">
              <button
                type="button"
                onClick={() => setActiveCat("all")}
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm",
                  activeCat === "all"
                    ? "bg-[#4A1C24] text-[#FAF7F2]"
                    : "text-[#43282C] hover:bg-[#F3EDE3] hover:text-[#4A1C24]"
                )}
              >
                All ({ALL_CATALOG_ITEMS.length})
              </button>
              {FULL_CATALOG_CATEGORIES.map((cat) => {
                const selected = cat.key === activeCat;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setActiveCat(cat.key)}
                    className={cn(
                      "rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm",
                      selected
                        ? "bg-[#4A1C24] text-[#FAF7F2]"
                        : "text-[#43282C] hover:bg-[#F3EDE3] hover:text-[#4A1C24]"
                    )}
                  >
                    {cat.label} ({cat.items.length})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#664C50]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Design ya rang search karein"
                className="w-full rounded-full bg-[#FAF7F2] py-2.5 pl-10 pr-4 text-sm text-[#241114] ring-1 ring-[#4A1C24]/18 placeholder:text-[#876E71] focus:outline-none focus:ring-2 focus:ring-[#4A1C24]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Grid */}
      <main className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
        {filteredItems.length === 0 ? (
          <div className="rounded-3xl bg-[#F3EDE3] px-6 py-16 text-center ring-1 ring-[#4A1C24]/12">
            <p className="font-instrument-serif text-3xl text-[#4A1C24]">
              Koi Design Nahi Mila
            </p>
            <p className="mt-2 text-sm text-[#5F4649]">
              Koi aur lafz likh kar talash karein ya category tab badlein.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCat("all");
              }}
              className="mt-6 rounded-full bg-[#4A1C24] px-6 py-2.5 text-sm font-medium text-[#FAF7F2]"
            >
              Sab Designs Dekhein
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredItems.map((item) => (
              <CatalogCard
                key={item.id}
                item={item}
                onInspect={openModal}
                onBook={(it) => onBookDesign(it.name)}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />

      {/* Detail Inspection Modal (with Outfit <-> Model Toggle for Sarees) */}
      {modalItem &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={modalItem.name}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#241114]/70 p-4 backdrop-blur-[2px]"
            onClick={() => setModalItem(null)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#FAF7F2] p-6 text-[#241114] ring-1 ring-[#4A1C24]/20 sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setModalItem(null)}
                aria-label="Band Karein"
                className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3EDE3] text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid gap-8 md:grid-cols-[280px_1fr] md:items-center">
                <div className="mx-auto w-full max-w-[280px]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#F3EDE3] p-4 ring-1 ring-[#4A1C24]/12">
                    <img
                      src={
                        modalShowModel && modalItem.hoverImage
                          ? modalItem.hoverImage
                          : modalItem.image
                      }
                      alt={modalItem.name}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  {modalItem.hoverImage && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setModalShowModel(false)}
                        className={cn(
                          "rounded-full py-2 text-xs font-medium ring-1 transition-colors",
                          !modalShowModel
                            ? "bg-[#4A1C24] text-[#FAF7F2] ring-[#4A1C24]"
                            : "bg-[#F3EDE3] text-[#4A1C24] ring-[#4A1C24]/15"
                        )}
                      >
                        Outfit Look
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalShowModel(true)}
                        className={cn(
                          "rounded-full py-2 text-xs font-medium ring-1 transition-colors",
                          modalShowModel
                            ? "bg-[#4A1C24] text-[#FAF7F2] ring-[#4A1C24]"
                            : "bg-[#F3EDE3] text-[#4A1C24] ring-[#4A1C24]/15"
                        )}
                      >
                        Model Look
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <span className="inline-flex items-center rounded-none bg-[#4A1C24] px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F2]">
                    {modalItem.category}
                  </span>
                  <h2 className="mt-3 font-instrument-serif text-3xl text-[#4A1C24] sm:text-4xl">
                    {modalItem.name}
                  </h2>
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
                    <button
                      type="button"
                      onClick={() => handleBookFromModal(modalItem)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#4A1C24] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F]"
                    >
                      Is Design Ki Silai Book Karein
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalItem(null)}
                      className="rounded-full bg-[#F3EDE3] px-5 py-3 text-sm font-medium text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
                    >
                      Band Karein
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default CollectionPage;
