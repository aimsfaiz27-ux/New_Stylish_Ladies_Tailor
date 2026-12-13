import React, { useEffect, useState } from "react";
import { CheckCircle2, MapPin, Phone, Scissors, User } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppFloatingButton";
import {
  buildSuitBookingText,
  buildWhatsAppUrl,
  SHOP_ADDRESS,
  SHOP_OWNER_NAME,
  SHOP_WHATSAPP_LOCAL,
} from "@/lib/whatsapp";

interface ContactSectionProps {
  selectedDesign: string;
  onClearSelectedDesign: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  selectedDesign,
  onClearSelectedDesign,
}) => {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (selectedDesign) {
      setMessage(`Assalam o Alaikum mujhe ${selectedDesign} design ki silai book karwani hai`);
      setSubmitted(false);
    }
  }, [selectedDesign]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    const text = buildSuitBookingText(name, message);
    const url = buildWhatsAppUrl(text);
    setLastWhatsappUrl(url);
    setSubmitted(true);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const resetForm = () => {
    setSubmitted(false);
    setName("");
    setMessage("");
    setLastWhatsappUrl("");
    onClearSelectedDesign();
  };

  const directChatUrl = buildWhatsAppUrl(
    "Assalam o Alaikum Muhammad Salman Khan mujhe suit silai ke mutabiq maloomat chahiye"
  );

  return (
    <section
      id="contact"
      className="border-t border-[#4A1C24]/12 bg-[#FAF7F2] py-16 text-[#241114] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-none bg-[#F3EDE3] px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#4A1C24] ring-1 ring-[#4A1C24]/15">
            Contact Us
          </span>
          <h2 className="mt-4 font-instrument-serif text-3xl font-normal tracking-tight text-[#4A1C24] sm:text-4xl md:text-5xl">
            Silai Ka Order Ya Mashwara Lein
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5F4649] sm:text-base">
            Apna naam aur paigham likhein aur submit karte he seedha Muhammad Salman Khan ke WhatsApp par rabta karein.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left: Shop Details Card in Burgundy Brown */}
          <div className="flex flex-col justify-between rounded-3xl bg-[#4A1C24] p-8 text-[#FAF7F2] lg:col-span-5">
            <div>
              <div className="flex items-center gap-3">
                <img
                  src="/images/logo-mark.png"
                  alt="New Stylish Ladies Tailor"
                  className="h-12 w-auto rounded-lg bg-[#FAF7F2] p-1.5 object-contain"
                />
                <div>
                  <h3 className="font-instrument-serif text-2xl text-[#FAF7F2]">
                    New Stylish Ladies Tailor
                  </h3>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#EAE1D4]">
                    1999 Se Khidmat Mein
                  </p>
                </div>
              </div>

              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-3.5">
                  <User className="mt-0.5 h-5 w-5 shrink-0 text-[#EAE1D4]" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#EAE1D4]">
                      Owner Name
                    </p>
                    <p className="mt-0.5 font-medium text-[#FAF7F2]">
                      {SHOP_OWNER_NAME}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#EAE1D4]" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#EAE1D4]">
                      Phone aur WhatsApp
                    </p>
                    <a
                      href={directChatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-block font-medium text-[#FAF7F2] underline-offset-4 hover:underline"
                    >
                      {SHOP_WHATSAPP_LOCAL}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#EAE1D4]" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#EAE1D4]">
                      Shop Address
                    </p>
                    <p className="mt-0.5 text-sm text-[#FAF7F2]">
                      {SHOP_ADDRESS}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Scissors className="mt-0.5 h-5 w-5 shrink-0 text-[#EAE1D4]" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#EAE1D4]">
                      Mukammal Khidmat
                    </p>
                    <p className="mt-0.5 text-sm text-[#FAF7F2]">
                      Stitching . Cutting . Alteration aur Embroidery
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-2xl bg-[#361219] p-5 ring-1 ring-[#FAF7F2]/12">
              <p className="text-xs leading-relaxed text-[#EAE1D4]">
                Direct WhatsApp par baat karne ya apni suit tasveer bhejne ke liye neechay click karein.
              </p>
              <a
                href={directChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1EB958]"
              >
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                Direct WhatsApp {SHOP_WHATSAPP_LOCAL}
              </a>
            </div>
          </div>

          {/* Right: Two-Field Name + Message WhatsApp Form */}
          <div className="rounded-3xl bg-[#F3EDE3] p-8 ring-1 ring-[#4A1C24]/15 lg:col-span-7">
            {submitted ? (
              <div className="flex h-full flex-col items-center justify-center py-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-instrument-serif text-3xl text-[#4A1C24]">
                  WhatsApp Par Paigham Tayyar Hai
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#43282C]">
                  Shukriya {name}. Aap ka paigham WhatsApp par bhej diya gaya hai. Agar naya tab na khule to neechay button par click karein.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={lastWhatsappUrl || directChatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1EB958]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    WhatsApp Kholein
                  </a>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-full bg-[#4A1C24] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F]"
                  >
                    Naya Paigham Likhein
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex h-full flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="customer-name"
                      className="block text-xs font-medium uppercase tracking-[0.14em] text-[#4A1C24]"
                    >
                      Aap Ka Naam
                    </label>
                    <input
                      id="customer-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Apna naam likhein"
                      className="mt-2 w-full rounded-xl bg-[#FAF7F2] px-4 py-3.5 text-sm text-[#241114] ring-1 ring-[#4A1C24]/18 placeholder:text-[#876E71] focus:outline-none focus:ring-2 focus:ring-[#4A1C24]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="customer-message"
                      className="block text-xs font-medium uppercase tracking-[0.14em] text-[#4A1C24]"
                    >
                      Aap Ka Paigham
                    </label>
                    <textarea
                      id="customer-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Apne suit ya design ka paigham likhein"
                      className="mt-2 w-full rounded-xl bg-[#FAF7F2] px-4 py-3.5 text-sm text-[#241114] ring-1 ring-[#4A1C24]/18 placeholder:text-[#876E71] focus:outline-none focus:ring-2 focus:ring-[#4A1C24]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#4A1C24] px-7 py-3.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F] sm:w-auto"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                    WhatsApp Par Bhejein
                  </button>
                  <a
                    href={directChatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FAF7F2] px-6 py-3.5 text-sm font-medium text-[#4A1C24] ring-1 ring-[#4A1C24]/18 transition-colors hover:bg-[#EAE1D4] sm:w-auto"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                    Seedha WhatsApp Kholein
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
