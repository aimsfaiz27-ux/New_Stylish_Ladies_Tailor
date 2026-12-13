export const SHOP_WHATSAPP_LOCAL = "03062573751";
export const SHOP_WHATSAPP_INTL = "923062573751";
export const SHOP_OWNER_NAME = "Muhammad Salman Khan";
export const SHOP_ADDRESS = "Hussianabad Block 2 FB area Near Suffah Masjid";

export function buildWhatsAppUrl(text?: string): string {
  const base = `https://wa.me/${SHOP_WHATSAPP_INTL}`;
  if (!text || !text.trim()) return base;
  return `${base}?text=${encodeURIComponent(text.trim())}`;
}

export function buildSuitBookingText(name: string, message: string): string {
  const cleanName = name.trim();
  const cleanMessage = message.trim();
  if (cleanName && cleanMessage) {
    return `Assalam o Alaikum ${SHOP_OWNER_NAME}\nNaam ${cleanName}\nPaigham ${cleanMessage}`;
  }
  if (cleanMessage) {
    return `Assalam o Alaikum ${SHOP_OWNER_NAME}\n${cleanMessage}`;
  }
  return `Assalam o Alaikum ${SHOP_OWNER_NAME} mujhe ladies suit silai ke mutabiq rabta karna hai`;
}
