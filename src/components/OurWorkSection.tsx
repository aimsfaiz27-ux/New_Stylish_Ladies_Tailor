import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, ArrowUpRight, Check, Repeat, X } from "lucide-react";
import CurvedLensCarousel, { type LensSlide } from "@/components/ui/3d-curved-carousel";
import ArcCardCarousel, { type ArcCardItem } from "@/components/ui/arc-card-carousel";
import {
  DUPATTA_ITEMS,
  KAMEEZ_ITEMS,
  SAREE_ITEMS,
  SHALWAR_ITEMS,
  type CatalogItem,
  type GarmentCategoryKey,
} from "@/data/garments";
import { WhatsAppIcon } from "@/components/WhatsAppFloatingButton";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface EnsembleLook {
  id: string;
  title: string;
  occasion: string;
  description: string;
  highlights: string[];
  pieces: { label: string; image: string }[];
}

const CURATED_ENSEMBLES: EnsembleLook[] = [
  {
    id: "ensemble-ivory",
    title: "Ivory Chikankari Three Piece",
    occasion: "Daily aur Eid Wear",
    description:
      "Safed chikankari kurta ke sath lace tulip shalwar aur scallop organza dupatta ka mukammal jor.",
    highlights: [
      "Notch gala chikankari kurta safai se piping ke sath",
      "Curved overlap tulip shalwar kinaron par crochet lace",
      "Chaar taraf scallop cutwork organza dupatta finishing",
    ],
    pieces: [
      { label: "Ivory Chikankari Kurta", image: "/images/garments/kameez/1.png" },
      { label: "Lace Tulip Shalwar", image: "/images/garments/shalwar/3.png" },
      { label: "Scallop Organza Dupatta", image: "/images/garments/dupatta/1.png" },
    ],
  },
  {
    id: "ensemble-burgundy",
    title: "Burgundy Velvet Bridal Set",
    occasion: "Bridal aur Walima",
    description:
      "Gehra burgundy velvet maxi par sunehri zardozi kaam aur matching banarasi zari dupatta.",
    highlights: [
      "16 kaliyon ka khubsurat gher aur shamoz astar silai",
      "Matching sunehri zari banarasi dupatta border palta",
      "Naap ke mutabiq mazboot concealed zip fitting",
    ],
    pieces: [
      { label: "Burgundy Velvet Maxi", image: "/images/garments/maxi/2.png" },
      { label: "Burgundy Banarasi Dupatta", image: "/images/garments/dupatta/2.png" },
    ],
  },
  {
    id: "ensemble-sabz",
    title: "Sabz Resham Festive Suit",
    occasion: "Formal Mehfil",
    description:
      "Sabz sunehri kadhai kurta ke sath wide palazzo trouser aur phoolon wala pista net dupatta.",
    highlights: [
      "Silk ya karandi par gale aur daaman ki kadhai setting",
      "Chauray paanchay aur invisible hem palazzo trouser",
      "Net dupatta par rang birangi resham aur scallop kinara",
    ],
    pieces: [
      { label: "Sabz Kadhai Kurta", image: "/images/garments/kameez/2.png" },
      { label: "Wide Palazzo Trouser", image: "/images/garments/shalwar/6.png" },
      { label: "Pista Floral Dupatta", image: "/images/garments/dupatta/7.png" },
    ],
  },
  {
    id: "ensemble-mustard",
    title: "Mustard Mehndi Pairing",
    occasion: "Mayoun aur Dholki",
    description:
      "Peela patti gala kurta ke sath dhoti pleated shalwar aur rangeen gota kinari bandhani dupatta.",
    highlights: [
      "Button patti gala aur neat shoulder fitting",
      "Gehri pleats wali dhoti shalwar embroidered cuff ke sath",
      "Bandhani dupatta par sunehri gota aur kiran setting",
    ],
    pieces: [
      { label: "Mustard Patti Kurta", image: "/images/garments/kameez/3.png" },
      { label: "Dhoti Pleated Shalwar", image: "/images/garments/shalwar/5.png" },
      { label: "Bandhani Gota Dupatta", image: "/images/garments/dupatta/5.png" },
    ],
  },
];

type FourWorkCat = "dupatta" | "kameez" | "saree" | "trouser";

interface WorkCategoryTab {
  key: FourWorkCat;
  catalogKey: GarmentCategoryKey;
  label: string;
  items: CatalogItem[];
}

const FOUR_WORK_TABS: WorkCategoryTab[] = [
  {
    key: "kameez",
    catalogKey: "kameez",
    label: "Kameez",
    items: KAMEEZ_ITEMS.slice(10, 15),
  },
  {
    key: "dupatta",
    catalogKey: "dupatta",
    label: "Dupatta",
    items: DUPATTA_ITEMS.slice(0, 5),
  },
  {
    key: "saree",
    catalogKey: "saree",
    label: "Saree",
    items: SAREE_ITEMS.slice(0, 5),
  },
  {
    key: "trouser",
    catalogKey: "shalwar",
    label: "Trouser",
    items: SHALWAR_ITEMS.slice(0, 5),
  },
];

interface OurWorkSectionProps {
  onSelectDesign: (designName: string) => void;
  onViewAll?: (category: GarmentCategoryKey | "all") => void;
}

export const OurWorkSection: React.FC<OurWorkSectionProps> = ({
  onSelectDesign,
  onViewAll,
}) => {
  const [activeTab, setActiveTab] = useState<FourWorkCat>("kameez");
  const [selectedEnsemble, setSelectedEnsemble] = useState<EnsembleLook | null>(null);
  const [selectedCatalogItem, setSelectedCatalogItem] = useState<CatalogItem | null>(null);
  const [modalShowModel, setModalShowModel] = useState(false);

  const currentTab =
    FOUR_WORK_TABS.find((t) => t.key === activeTab) ?? FOUR_WORK_TABS[0];

  const carouselData = useMemo(() => {
    const slides: LensSlide[] = [];
    const ensembleBySlideIndex: EnsembleLook[] = [];
    for (const ens of CURATED_ENSEMBLES) {
      for (const piece of ens.pieces) {
        slides.push({
          id: `${ens.id}-${piece.label}`,
          kicker: ens.title,
          title: piece.label,
          caption: ens.description,
          image: piece.image,
          alt: piece.label,
        });
        ensembleBySlideIndex.push(ens);
      }
    }
    return { slides, ensembleBySlideIndex };
  }, []);

  const arcItems = useMemo<ArcCardItem[]>(
    () =>
      currentTab.items.map((item) => ({
        src: item.image ?? "",
        alt: item.name,
        category: currentTab.label,
        title: item.name,
        meta: item.description,
      })),
    [currentTab]
  );

  useEffect(() => {
    if (!selectedEnsemble && !selectedCatalogItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedEnsemble(null);
        setSelectedCatalogItem(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedEnsemble, selectedCatalogItem]);

  const handleBookToForm = (designTitle: string) => {
    setSelectedEnsemble(null);
    setSelectedCatalogItem(null);
    onSelectDesign(designTitle);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="our-work" className="text-[#241114]">
      {/* Top Part: Charcoal Black + Burgundy Animated Gradient Stage with 3D Lens Carousel */}
      <div className="bg-charcoal-burgundy-animated py-16 text-[#FAF7F2] sm:py-20 lg:py-24">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <span className="inline-flex items-center rounded-none bg-[#FAF7F2]/10 px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#EAE1D4] ring-1 ring-[#FAF7F2]/20">
            Our Work
          </span>
          <h2 className="mt-4 font-instrument-serif text-3xl font-normal tracking-tight text-[#FAF7F2] sm:text-4xl md:text-5xl">
            Mukammal Suits Aur Asli Silai Ka Muntakhib Kaam
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#EAE1D4] sm:text-base">
            Har jode ki kameez tulip shalwar aur dupatta alag tasveer mein dekhein. Kisi bhi garment par click karke mukammal jode ka detail card kholein.
          </p>
        </div>

        <div className="mt-10">
          <CurvedLensCarousel
            slides={carouselData.slides}
            label="Muntakhib Jode"
            bend={0.28}
            cardSurface="#FAF7F2"
            height="430px"
            centerActionLabel="Card Kholein"
            orderActionLabel="Is Jode Ka Order Karein"
            onSlideClick={(idx) => {
              const ens = carouselData.ensembleBySlideIndex[idx];
              if (ens) setSelectedEnsemble(ens);
            }}
            onOrderSlide={(idx) => {
              const ens = carouselData.ensembleBySlideIndex[idx];
              if (ens) handleBookToForm(ens.title);
            }}
          />
        </div>
      </div>

      {/* Bottom Part: Creamy Offwhite Section with Arc Card Carousel */}
      <div className="bg-[#FAF7F2] pt-16 pb-12 text-[#241114] sm:pt-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center justify-between gap-4 border-b border-[#4A1C24]/12 pb-8 sm:flex-row">
            <div>
              <h3 className="font-instrument-serif text-3xl text-[#4A1C24] sm:text-4xl">
                Mukammal Design Catalogue
              </h3>
              <p className="mt-1 text-sm text-[#5F4649]">
                Scroll karte jayein aur side par har Kameez Dupatta Saree aur Trouser ka design aur tafseel dekhein.
              </p>
            </div>

            <div className="inline-flex flex-wrap gap-1.5 rounded-full bg-[#F3EDE3] p-1.5 ring-1 ring-[#4A1C24]/15">
              {FOUR_WORK_TABS.map((tab) => {
                const selected = tab.key === activeTab;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                      selected
                        ? "bg-[#4A1C24] text-[#FAF7F2]"
                        : "text-[#43282C] hover:text-[#4A1C24]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Scroll-Driven Wheel Arc Carousel on Creamy Offwhite */}
        <ArcCardCarousel
          key={activeTab}
          items={arcItems}
          height="90svh"
          scrollPerCard={0.42}
          step={15}
          radius={14}
          caption={true}
          loop={false}
          ariaLabel={`${currentTab.label} wheel showcase`}
          onCardClick={(idx) => {
            const picked = currentTab.items[idx];
            if (picked) {
              setModalShowModel(false);
              setSelectedCatalogItem(picked);
            }
          }}
          onBookCard={(idx) => {
            const picked = currentTab.items[idx];
            if (picked) handleBookToForm(picked.name);
          }}
        />

        {onViewAll && (
          <div className="mx-auto flex max-w-7xl justify-center px-6 pt-6 pb-8">
            <button
              type="button"
              onClick={() => onViewAll(currentTab.catalogKey)}
              className="inline-flex items-center gap-2 rounded-full bg-[#4A1C24] px-8 py-3.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F]"
            >
              View All Collection
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Ensemble Card Modal (triggered from 3D Carousel) */}
      {selectedEnsemble &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedEnsemble.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#241114]/70 p-4 backdrop-blur-[2px]"
            onClick={() => setSelectedEnsemble(null)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#FAF7F2] p-6 text-[#241114] ring-1 ring-[#4A1C24]/20 sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedEnsemble(null)}
                aria-label="Band Karein"
                className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3EDE3] text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="inline-flex items-center rounded-none bg-[#F3EDE3] px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-[#4A1C24] ring-1 ring-[#4A1C24]/15">
                {selectedEnsemble.occasion}
              </span>
              <h3 className="mt-3 font-instrument-serif text-3xl text-[#4A1C24] sm:text-4xl">
                {selectedEnsemble.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5F4649] sm:text-base">
                {selectedEnsemble.description}
              </p>

              <div
                className={`mt-6 grid gap-3 rounded-2xl bg-[#F3EDE3] p-4 ring-1 ring-[#4A1C24]/12 ${
                  selectedEnsemble.pieces.length === 2 ? "grid-cols-2" : "grid-cols-3"
                }`}
              >
                {selectedEnsemble.pieces.map((piece) => (
                  <div key={piece.label} className="flex flex-col items-center text-center">
                    <div className="aspect-[200/270] w-full overflow-hidden rounded-xl bg-[#FAF7F2] p-2">
                      <img
                        src={piece.image}
                        alt={piece.label}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <span className="mt-2 text-xs font-medium text-[#4A1C24]">
                      {piece.label}
                    </span>
                  </div>
                ))}
              </div>

              <ul className="mt-5 space-y-2 border-t border-[#4A1C24]/12 pt-5">
                {selectedEnsemble.highlights.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-sm text-[#43282C]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4A1C24]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleBookToForm(selectedEnsemble.title)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#4A1C24] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F]"
                >
                  Is Jode Ka Order Karein
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={buildWhatsAppUrl(
                    `Assalam o Alaikum Muhammad Salman Khan mujhe ${selectedEnsemble.title} silai karwana hai`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1EB958]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  WhatsApp Par Bhejein
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Catalogue Garment Detail Card Modal (triggered from ArcCardCarousel) */}
      {selectedCatalogItem &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedCatalogItem.name}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#241114]/70 p-4 backdrop-blur-[2px]"
            onClick={() => setSelectedCatalogItem(null)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#FAF7F2] p-6 text-[#241114] ring-1 ring-[#4A1C24]/20 sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedCatalogItem(null)}
                aria-label="Band Karein"
                className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3EDE3] text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid gap-8 md:grid-cols-[260px_1fr] md:items-center">
                <div className="mx-auto w-full max-w-[260px]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#F3EDE3] p-4 ring-1 ring-[#4A1C24]/12">
                    <img
                      src={
                        modalShowModel && selectedCatalogItem.hoverImage
                          ? selectedCatalogItem.hoverImage
                          : selectedCatalogItem.image
                      }
                      alt={selectedCatalogItem.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  {selectedCatalogItem.hoverImage && (
                    <button
                      type="button"
                      onClick={() => setModalShowModel((m) => !m)}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F3EDE3] px-4 py-2 text-xs font-medium text-[#4A1C24] ring-1 ring-[#4A1C24]/15 transition-colors hover:bg-[#EAE1D4]"
                    >
                      <Repeat className="h-3.5 w-3.5" />
                      {modalShowModel ? "Outfit Look Dekhein" : "Model Drape Dekhein"}
                    </button>
                  )}
                </div>

                <div>
                  <span className="inline-flex items-center rounded-none bg-[#4A1C24] px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F2]">
                    {currentTab.label}
                  </span>
                  <h3 className="mt-3 font-instrument-serif text-3xl text-[#4A1C24] sm:text-4xl">
                    {selectedCatalogItem.name}
                  </h3>
                  {selectedCatalogItem.description && (
                    <p className="mt-3 text-sm leading-relaxed text-[#5F4649] sm:text-base">
                      {selectedCatalogItem.description}
                    </p>
                  )}

                  {selectedCatalogItem.details && selectedCatalogItem.details.length > 0 && (
                    <ul className="mt-5 space-y-2 border-t border-[#4A1C24]/12 pt-5">
                      {selectedCatalogItem.details.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5 text-sm text-[#43282C]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4A1C24]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleBookToForm(selectedCatalogItem.name)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#4A1C24] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F]"
                    >
                      Is Design Ki Silai Book Karein
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        `Assalam o Alaikum Muhammad Salman Khan mujhe ${selectedCatalogItem.name} silai karwana hai`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1EB958]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      WhatsApp Par Bhejein
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};
