export interface PricingTier {
  id: string;
  name: string;
  price: string;
  note: string;
}

export const TAILORING_PRICES: PricingTier[] = [
  {
    id: "sada-suit",
    name: "Sada Suit Ki Silai",
    price: "1300 PKR",
    note: "Lawn cotton aur rozana suits ki safai aur naap fitting",
  },
  {
    id: "dori-piping",
    name: "Dori Patti Piping",
    price: "2300 / 2400 / 2200 PKR",
    note: "Gale chaak aur daaman par nafees dori piping aur patti",
  },
  {
    id: "astar-normal",
    name: "Astar Wala Suit Normal",
    price: "2800 PKR",
    note: "Chiffon net aur silk suits ke liye mukammal astar silai",
  },
  {
    id: "cut-dana-astar",
    name: "Cut Dane Wala Astar Suit",
    price: "4000 PKR",
    note: "Bhari kaam cut dana aur formal fancy suits ki mahir silai",
  },
  {
    id: "saree-blouse",
    name: "Saree Blouse Ki Silai",
    price: "4000 PKR",
    note: "Fitted designer blouse fall pico aur saree draping setting",
  },
];

export const ASSISTANT_THINKING_LINES = [
  "Assalam o Alaikum aap ko konsa suit silwana hai",
  "Sada suit 1300 PKR se aghaz hota hai",
  "Koi bhi gala ya design tasveer bataiye",
  "Chat karne ke liye click karein",
  "Dori patti piping aur astar suits dastiyab hain",
];

export const CHAT_SUGGESTIONS = [
  "Sada suit ki silai ke kitne paise hain",
  "Kya meri pasand ka gala aur design ban jayega",
  "Astar wala aur cut dane wala suit rate batayein",
  "Dori patti piping aur saree blouse charges kya hain",
  "Shop ka pata aur owner ka naam batayein",
];

export interface ChatHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ShopChatResponse {
  ok: boolean;
  reply: string;
}

const FALLBACK_CONTACT_REPLY =
  "Maaf kijiye, abhi chat assistant jawab nahi de pa raha. Barahe meharbani WhatsApp 03062573751 par rabta karein.";

export async function sendShopChatMessage(
  messages: ChatHistoryTurn[]
): Promise<ShopChatResponse> {
  const payload = messages
    .slice(-12)
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, 500),
    }))
    .filter((m) => m.content.length > 0);

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: payload }),
    });
    const data = (await res.json()) as Partial<ShopChatResponse>;
    if (typeof data.reply === "string" && data.reply.trim()) {
      return {
        ok: Boolean(res.ok && data.ok),
        reply: data.reply.trim(),
      };
    }
    return { ok: false, reply: FALLBACK_CONTACT_REPLY };
  } catch {
    return { ok: false, reply: FALLBACK_CONTACT_REPLY };
  }
}
