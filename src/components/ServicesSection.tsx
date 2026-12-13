import React, { useMemo } from "react";
import { Flower2, Ruler, Scissors, SlidersHorizontal, Sparkles } from "lucide-react";
import { CardFan, type FanItem } from "@/components/ui/card-fan";

const SERVICES = [
  {
    id: "stitching",
    note: "Nafees Silai",
    title: "Stitching",
    subtitle: "Har Style Ki Nafees Silai",
    description:
      "Lawn cotton silk organza aur velvet ke har tarah ke suits. Simple kurta shalwar se lekar bridal aur party wear maxi tak mukammal safai ke sath silai ki jati hai.",
    icon: Scissors,
  },
  {
    id: "cutting",
    note: "Master Pattern",
    title: "Cutting",
    subtitle: "Master Pattern aur Naap",
    description:
      "Muhammad Salman Khan ki mahirana cutting jo har jism aur size par bilkul durust baithti hai. Gale kandhe aur fitting mein kisi jhol ki gunjaish nahi rehti.",
    icon: Ruler,
  },
  {
    id: "alteration",
    note: "Durust Fitting",
    title: "Alteration",
    subtitle: "Purane aur Naye Suits Ki Fitting",
    description:
      "Ready made suits ya pehle se sile hue kapdon ki lambaai chaak gala aur fitting ko is tarah durust kiya jata hai ke asli look bilkul barkarar rahe.",
    icon: SlidersHorizontal,
  },
  {
    id: "embroidery",
    note: "Baarik Kadhai",
    title: "Embroidery",
    subtitle: "Resham Tilla aur Dhage Ka Kaam",
    description:
      "Aap ke diye gaye design ke mutabiq gale daaman aur baazu par baarik kadhai. Cutwork scallop lace aur tassels ke sath suit ko mukammal shakal di jati hai.",
    icon: Flower2,
  },
  {
    id: "custom-suits",
    note: "Har Design Tayyar",
    title: "Custom Design",
    subtitle: "Tasveer Dekh Kar Silai",
    description:
      "Aap apni pasand ka koi bhi design ya tasveer dikhayein. Saree blouse bridal peshwas aur three piece suit bilkul wesa he tayyar kar diya jata hai.",
    icon: Sparkles,
  },
];

export const ServicesSection: React.FC = () => {
  const fanItems = useMemo<FanItem[]>(
    () =>
      SERVICES.map((service) => {
        const Icon = service.icon;
        return {
          id: service.id,
          note: service.note,
          label: service.title,
          content: (
            <article className="flex h-full flex-col justify-between bg-[#FAF7F2] p-6 text-left text-[#241114] sm:p-7">
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4A1C24] text-[#FAF7F2]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-instrument-serif text-3xl text-[#4A1C24]">
                  {service.title}
                </h3>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#664C50]">
                  {service.subtitle}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#43282C] sm:text-sm">
                  {service.description}
                </p>
              </div>
              <p className="border-t border-[#4A1C24]/12 pt-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#664C50]">
                New Stylish Ladies Tailor
              </p>
            </article>
          ),
        };
      }),
    []
  );

  return (
    <section
      id="services"
      className="bg-[#4A1C24] py-16 text-[#FAF7F2] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-none bg-[#FAF7F2]/10 px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#EAE1D4] ring-1 ring-[#FAF7F2]/20">
            Services
          </span>
          <h2 className="mt-4 font-instrument-serif text-3xl font-normal tracking-tight text-[#FAF7F2] sm:text-4xl md:text-5xl">
            Har Tarah Ka Suit Aur Har Design Tayyar Hota Hai
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#EAE1D4] sm:text-base">
            Jesa bhi design aap le kar aayein ya tasveer dikhayein. Cutting se lekar aakhri press tak mukammal tailoring khidmat yahan maujood hain.
          </p>
        </div>

        <div className="mt-10">
          <CardFan items={fanItems} initialIndex={0} autoplay={true} interval={3600} />
        </div>

        <div className="mt-10 rounded-3xl bg-[#361219] px-6 py-7 ring-1 ring-[#FAF7F2]/15 sm:px-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-instrument-serif text-2xl text-[#FAF7F2] sm:text-3xl">
                Aap Ka Design Hamari Zimmedari
              </h3>
              <p className="mt-1 text-sm text-[#EAE1D4]">
                Kameez shalwar. Trouser. Tulip shalwar. Palazzo. Peshwas aur Bridal Maxi har tarah ke suits order par tayyar kiye jate hain.
              </p>
            </div>
            <a
              href="#contact"
              className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] px-6 py-3 text-sm font-medium text-[#4A1C24] transition-colors hover:bg-[#F3ECE2]"
            >
              Apna Design Bhejein
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
