import React from "react";
import { Award } from "lucide-react";
import TeamLanyardRail, { type LanyardMember } from "@/components/ui/team-lanyard-rail";

const KARIGAR_TEAM: LanyardMember[] = [
  {
    id: "ikram",
    name: "Ikram",
    role: "Senior Karegar",
    craftLabel: "Professional Karegar",
    team: "Bhot Purana Karegar",
    tone: 1,
    drop: 8,
    bio: "Shop ke sab se purane aur bharosemand karigar hain jo saalon se har tarah ke ladies suits ki mukammal aur nafees silai kar rahe hain.",
    tags: ["Mukammal Silai", "Purani Rawayat", "Saalon Ka Tajarba"],
  },
  {
    id: "shakeel",
    name: "Shakeel",
    role: "Stitching Karigar",
    craftLabel: "Professional Karegar",
    team: "Kameez aur Suit Silai",
    tone: 2,
    drop: 18,
    bio: "Har suit ke chaak patti gala aur astar ki silai ko barabar safai aur mazbooti ke sath tayyar karte hain.",
    tags: ["Chaak Patti Setting", "Astar Lining", "Neat Seam"],
  },
  {
    id: "sawal",
    name: "Sawal",
    role: "Cutting Support Karigar",
    craftLabel: "Professional Karegar",
    team: "Pattern aur Setting",
    tone: 3,
    drop: 4,
    bio: "Printed aur embroidery kapde ka design barabar mila kar cutting aur panel setting mein khas maharat rakhte hain.",
    tags: ["Print Matching", "Panel Cutting", "Naap Setting"],
  },
  {
    id: "muneeb",
    name: "Muneeb",
    role: "Lace aur Piping Karigar",
    craftLabel: "Professional Karegar",
    team: "Gala Daaman Finishing",
    tone: 4,
    drop: 20,
    bio: "Gale daaman aur baazu par dori piping joint lace cutwork aur scallop edge ki baarik finishing karte hain.",
    tags: ["Dori Piping", "Scallop Lace", "Cutwork Border"],
  },
  {
    id: "danish",
    name: "Danish",
    role: "Trouser aur Shalwar",
    craftLabel: "Professional Karegar",
    team: "Shalwar aur Palazzo",
    tone: 5,
    drop: 10,
    bio: "Patiala shalwar tulip trouser palazzo aur dhoti shalwar ki durust fitting aur paanchon ki nafees silai karte hain.",
    tags: ["Tulip Shalwar", "Palazzo Cut", "Trouser Fitting"],
  },
  {
    id: "waseeh",
    name: "Waseeh",
    role: "Embroidery aur Maxi",
    craftLabel: "Professional Karegar",
    team: "Bridal aur Party Wear",
    tone: 1,
    drop: 22,
    bio: "Heavy bridal maxi anarkali peshwas aur resham tilla embroidery ke jodon ki mukammal silai anjam dete hain.",
    tags: ["Bridal Maxi", "Kaliyon Ka Gher", "Kadhai Suit"],
  },
  {
    id: "rizwan",
    name: "Rizwan",
    role: "Alteration aur Press",
    craftLabel: "Professional Karegar",
    team: "Fitting Check Team",
    tone: 2,
    drop: 12,
    bio: "Delivery se pehle har suit ka naap check ready made alteration aur aakhri steam press mukammal safai se karte hain.",
    tags: ["Suit Alteration", "Naap Check", "Steam Press"],
  },
];

export const TeamSection: React.FC = () => {
  return (
    <section
      id="team"
      className="border-t border-[#4A1C24]/12 bg-[#F3EDE3] py-16 text-[#241114] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-none bg-[#FAF7F2] px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#4A1C24] ring-1 ring-[#4A1C24]/15">
            Team
          </span>
          <h2 className="mt-4 font-instrument-serif text-3xl font-normal tracking-tight text-[#4A1C24] sm:text-4xl md:text-5xl">
            Tajurbakar Hathon Ki Qayadat
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5F4649] sm:text-base">
            1999 se Muhammad Salman Khan aur unke mahir karigaron ki team har customer ke kapde poori tawajjo se tayyar karti hai.
          </p>
        </div>

        {/* Owner / Head Master Card with Salman Portrait */}
        <div className="mt-12 rounded-3xl bg-[#4A1C24] p-7 text-[#FAF7F2] sm:p-10">
          <div className="grid gap-8 md:grid-cols-[128px_1fr] md:items-center">
            <div className="h-32 w-28 overflow-hidden rounded-2xl bg-[#FAF7F2] ring-2 ring-[#FAF7F2]/25 sm:h-36 sm:w-32">
              <img
                src="/images/salman-atelier.webp"
                alt="Muhammad Salman Khan"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 rounded-none bg-[#FAF7F2]/12 px-3 py-1 text-xs font-medium text-[#EAE1D4]">
                <Award className="h-3.5 w-3.5" />
                Owner aur Head Master Cutter
              </div>
              <h3 className="mt-3 font-instrument-serif text-3xl text-[#FAF7F2] sm:text-4xl">
                Muhammad Salman Khan
              </h3>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#EAE1D4] sm:text-base">
                1999 se har tarah ke ladies suits ki master cutting aur design guidance. Aap ke diye gaye design ko samajh kar bilkul wesi he fitting aur silai tayyar karwana unki zimmedari hai.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Lanyard Rail showcasing all 7 Professional Karegars */}
        <div className="mt-8 rounded-3xl ring-1 ring-[#4A1C24]/12">
          <TeamLanyardRail
            items={KARIGAR_TEAM}
            eyebrow="Workshop Team"
            heading="Professional Karegar"
            caption="Kisi bhi karigar badge par cursor rakhein pakad kar hilaayein ya click karke tafseel dekhein"
            autoplay={true}
            interval={2800}
            className="rounded-3xl"
          />
        </div>
      </div>
    </section>
  );
};
