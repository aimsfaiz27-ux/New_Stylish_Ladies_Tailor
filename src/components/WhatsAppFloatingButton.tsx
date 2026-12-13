import React from "react";
import { buildWhatsAppUrl, SHOP_WHATSAPP_LOCAL } from "@/lib/whatsapp";

export const WhatsAppIcon: React.FC<{ className?: string }> = ({
  className = "h-5 w-5",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M12.04 2C6.51 2 2 6.48 2 12c0 1.98.58 3.91 1.67 5.56L2.54 22l4.58-1.18A10.02 10.02 0 0 0 12.04 22C17.56 22 22 17.51 22 12S17.56 2 12.04 2Zm5.82 14.12c-.24.68-1.42 1.29-1.97 1.37-.52.08-1.18.11-1.91-.12-.44-.14-1.01-.33-1.73-.64-3.04-1.31-5.02-4.38-5.17-4.58-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.05-2.52.27-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.52.25.6.86 2.09.94 2.24.08.15.13.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.3.79 1.31 1.7 2.12 1.17 1.04 2.16 1.36 2.46 1.51.3.15.48.13.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.73-.17 1.41Z" />
  </svg>
);

export const WhatsAppFloatingButton: React.FC = () => {
  const directUrl = buildWhatsAppUrl(
    "Assalam o Alaikum Muhammad Salman Khan mujhe suit silai ke mutabiq rabta karna hai"
  );

  return (
    <a
      href={directUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`WhatsApp par rabta karein ${SHOP_WHATSAPP_LOCAL}`}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-xs font-semibold text-white shadow-[0_12px_28px_rgba(36,17,20,0.22)] ring-2 ring-[#FAF7F2] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#1EB958] sm:bottom-6 sm:right-6 sm:px-5 sm:py-3.5 sm:text-sm"
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
};
