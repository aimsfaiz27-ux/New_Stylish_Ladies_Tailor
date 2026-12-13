import React from "react";
import { ArrowRight } from "lucide-react";
import TailorAssistant3D from "@/components/ui/tailor-assistant-3d";
import { TAILORING_PRICES } from "@/lib/tailor-knowledge";

interface PricingSectionProps {
  onSelectPricingDesign: (designName: string) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  onSelectPricingDesign,
}) => {
  const handleBookPriceTier = (tierName: string) => {
    onSelectPricingDesign(tierName);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="pricing"
      className="border-t border-[#4A1C24]/12 bg-[#F7F1E6] py-16 text-[#241114] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-none bg-[#F3EDE3] px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#4A1C24] ring-1 ring-[#4A1C24]/15">
            Pricing
          </span>
          <h2 className="mt-4 font-instrument-serif text-3xl font-normal tracking-tight text-[#4A1C24] sm:text-4xl md:text-5xl">
            Mukammal Silai Rates
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5F4649] sm:text-base">
            Har tarah ke ladies suits ki silai ke munasib rates dekhein aur kisi bhi rate par click karke fori order book karein.
          </p>
        </div>

        {/* Single Unified Ash White Card: Left Pricing List, Right Interactive 3D Plush Toy */}
        <div className="mt-12 rounded-3xl bg-[#EFEFED] p-6 shadow-[0_18px_42px_rgba(74,28,36,0.06)] ring-1 ring-[#4A1C24]/15 sm:p-10 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Side: Complete 5-Tier Pricing Table */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A1C24]/15 pb-4">
                <div>
                  <h3 className="font-instrument-serif text-2xl text-[#4A1C24] sm:text-3xl">
                    New Stylish Stitching Rates
                  </h3>
                  <p className="mt-1 text-xs text-[#664C50]">
                    Kisi bhi rate par click karke fori suit order likhein
                  </p>
                </div>
                <span className="rounded-none bg-[#FAF7F2] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A1C24] ring-1 ring-[#4A1C24]/15">
                  PKR Standard Rates
                </span>
              </div>

              <ul className="mt-3 divide-y divide-[#4A1C24]/12">
                {TAILORING_PRICES.map((tier, idx) => (
                  <li key={tier.id}>
                    <button
                      type="button"
                      onClick={() => handleBookPriceTier(`${tier.name} (${tier.price})`)}
                      className="group flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:bg-[#FAF7F2]/75 sm:px-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-instrument-serif text-xl text-[#9A7B3E]">
                            {idx + 1}.
                          </span>
                          <span className="font-instrument-serif text-xl text-[#4A1C24] transition-colors group-hover:text-[#5D252F] sm:text-2xl">
                            {tier.name}
                          </span>
                        </div>
                        <p className="mt-1 pl-6 text-xs text-[#5F4649]">
                          {tier.note}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="rounded-full bg-[#FAF7F2] px-4 py-1.5 text-xs font-semibold text-[#4A1C24] ring-1 ring-[#4A1C24]/16 transition-colors group-hover:bg-[#4A1C24] group-hover:text-[#FAF7F2] sm:text-sm">
                          {tier.price}
                        </span>
                        <ArrowRight className="hidden h-4 w-4 text-[#4A1C24] opacity-0 transition-opacity group-hover:opacity-100 sm:block" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Side: Pure Open 3D Interactive Plush Toy (No border, no box, no popup) */}
            <div className="flex min-h-[280px] items-center justify-center lg:col-span-5">
              <TailorAssistant3D
                imageSrc="/images/tailor-assistant.png"
                mood="thinking"
                sizePx={268}
                interactiveTilt={true}
                enableGlobalDrag={true}
                ariaLabel="3D tailoring plush toy pakad kar ghumayein ya phekhein"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
