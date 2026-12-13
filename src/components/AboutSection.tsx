import React from "react";
import { Award, CheckCircle2 } from "lucide-react";

const STATS = [
  { value: "1999", label: "Shop Qayam" },
  { value: "27 Saal", label: "Silai Ka Tajarba" },
  { value: "40+", label: "Asli Design Samples" },
  { value: "100%", label: "Custom Naap Fitting" },
];

const PROMISES = [
  "Har suit ki cutting Muhammad Salman Khan ki nigrani mein hoti hai",
  "Sada lawn suits se lekar bridal aur party wear tak har design tayyar hota hai",
  "Waqt ki pabandi aur baarik safai hamari 1999 se pehchan hai",
];

export const AboutSection: React.FC = () => {
  return (
    <section
      id="about"
      className="border-t border-[#4A1C24]/12 bg-[#FAF7F2] py-16 text-[#241114] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* Left: Muhammad Salman Khan Studio Portrait + Owner Heritage Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#F3EDE3] p-5 ring-1 ring-[#4A1C24]/15 sm:p-6">
              <div className="overflow-hidden rounded-2xl bg-[#FAF7F2] ring-1 ring-[#4A1C24]/12">
                <img
                  src="/images/salman-atelier.webp"
                  alt="Muhammad Salman Khan"
                  className="aspect-[4/5] w-full object-cover object-top"
                />
              </div>

              <div className="mt-6 rounded-2xl bg-[#4A1C24] p-6 text-[#FAF7F2]">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2]/12 text-[#FAF7F2]">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[#EAE1D4]">
                      Owner aur Master Tailor
                    </p>
                    <h3 className="font-instrument-serif text-2xl text-[#FAF7F2]">
                      Muhammad Salman Khan
                    </h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#EAE1D4]">
                  1999 se New Stylish Ladies Tailor ko aala maayar aur nafees ladies tailoring ki alamat banana hamara maqsad raha hai.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Editorial Story in Roman Urdu */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center rounded-none bg-[#F3EDE3] px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#4A1C24] ring-1 ring-[#4A1C24]/15">
              About
            </span>
            <h2 className="mt-4 font-instrument-serif text-3xl font-normal tracking-tight text-[#4A1C24] sm:text-4xl md:text-5xl">
              1999 Se Ladies Silai Ka Bharosemand Naam
            </h2>

            <p className="mt-5 text-base leading-relaxed text-[#43282C] sm:text-lg">
              New Stylish Ladies Tailor ka aaghaz 1999 mein Muhammad Salman Khan ne kiya. Hamara maqsad shuru se aik he raha hai ke har behan aur khatoon ko uske naap aur pasand ke mutabiq bilkul fit aur khoobsurat libaas mile.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#5F4649]">
              Chahe rozana pehenne ka sada cotton suit ho ya kisi khaas taqreeb ki embroidered maxi. Stitching. Cutting. Alteration aur Embroidery ka har marhala tajurbakar hathon se guzarta hai taake silai mein kisi qism ki kami na rahe.
            </p>

            <ul className="mt-6 space-y-3">
              {PROMISES.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-[#43282C] sm:text-base">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#4A1C24]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-[#F3EDE3] px-4 py-4 ring-1 ring-[#4A1C24]/12"
                >
                  <div className="font-instrument-serif text-2xl text-[#4A1C24] sm:text-3xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#664C50]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
