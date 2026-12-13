import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}
import ResponsiveHeroBanner from "@/components/ui/responsive-hero-banner";
import ClothingRailHero, { type RailGarment } from "@/components/ui/product-rail-gallery";
import { AboutSection } from "@/components/AboutSection";
import { ServicesSection } from "@/components/ServicesSection";
import { OurWorkSection } from "@/components/OurWorkSection";
import { TeamSection } from "@/components/TeamSection";
import { PricingSection } from "@/components/PricingSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { CollectionPage } from "@/components/CollectionPage";
import { WhatsAppFloatingButton } from "@/components/WhatsAppFloatingButton";
import { HANGER_RAIL_CATEGORIES, type GarmentCategoryKey } from "@/data/garments";

export function App() {
  const [view, setView] = useState<"home" | "collection">(() =>
    typeof window !== "undefined" && window.location.hash === "#collection"
      ? "collection"
      : "home"
  );
  const [collectionFilter, setCollectionFilter] = useState<GarmentCategoryKey | "all">("all");
  const [railCategory, setRailCategory] = useState<GarmentCategoryKey>("kameez");
  const [selectedDesign, setSelectedDesign] = useState<string>("");
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#collection") return;
      const dest = document.querySelector(hash);
      if (!dest) return;
      e.preventDefault();
      lenis.scrollTo(dest as HTMLElement, { duration: 1.1 });
    };
    document.addEventListener("click", onAnchorClick);

    return () => {
      document.removeEventListener("click", onAnchorClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [view]);

  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 180);
    return () => window.clearTimeout(t);
  }, [railCategory, view]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === "#collection") {
        setView("collection");
      } else {
        setView("home");
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const openCollection = (category: GarmentCategoryKey | "all" = "all") => {
    setCollectionFilter(category);
    setView("collection");
    window.history.pushState(null, "", "#collection");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToHome = () => {
    setView("home");
    window.history.pushState(null, "", "#home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBookFromCollection = (designName: string) => {
    setSelectedDesign(designName);
    setView("home");
    window.history.pushState(null, "", "#contact");
    window.setTimeout(() => {
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  const activeCategoryMeta =
    HANGER_RAIL_CATEGORIES.find((cat) => cat.key === railCategory) ??
    HANGER_RAIL_CATEGORIES[0];

  const handleBookFromRail = (garment: RailGarment) => {
    setSelectedDesign(garment.name);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  if (view === "collection") {
    return (
      <>
        <CollectionPage
          initialCategory={collectionFilter}
          onBackHome={backToHome}
          onBookDesign={handleBookFromCollection}
        />
        <WhatsAppFloatingButton />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#241114]">
      <ResponsiveHeroBanner />

      <main>
        <ClothingRailHero
          items={activeCategoryMeta.items}
          eyebrow="Our Suit"
          heading="Hanger Par Dekhein Asli Kameez Aur Suit Styles"
          caption={activeCategoryMeta.romanSubtitle}
          hanger="wood"
          autoplay={true}
          interval={3400}
          onBookDesign={handleBookFromRail}
          categorySlot={
            <div
              className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-[#FAF7F2] p-1.5 ring-1 ring-[#4A1C24]/15"
              role="tablist"
              aria-label="Suit categories"
            >
              {HANGER_RAIL_CATEGORIES.map((cat) => {
                const isSelected = cat.key === railCategory;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setRailCategory(cat.key)}
                    className={`rounded-full px-4 py-2 text-xs font-medium transition-colors sm:px-5 sm:text-sm ${
                      isSelected
                        ? "bg-[#4A1C24] text-[#FAF7F2]"
                        : "text-[#43282C] hover:bg-[#F3EDE3] hover:text-[#4A1C24]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          }
          action={
            <button
              type="button"
              onClick={() => openCollection("all")}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#4A1C24] px-8 py-3.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F]"
            >
              View All
              <ArrowUpRight className="h-4 w-4" />
            </button>
          }
        />

        <AboutSection />
        <ServicesSection />
        <OurWorkSection
          onSelectDesign={setSelectedDesign}
          onViewAll={openCollection}
        />
        <TeamSection />
        <PricingSection onSelectPricingDesign={setSelectedDesign} />
        <ContactSection
          selectedDesign={selectedDesign}
          onClearSelectedDesign={() => setSelectedDesign("")}
        />
      </main>

      <Footer />
      <WhatsAppFloatingButton />
    </div>
  );
}

export default App;
