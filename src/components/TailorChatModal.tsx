"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SendHorizontal, X } from "lucide-react";
import TailorAssistant3D from "@/components/ui/tailor-assistant-3d";
import {
  CHAT_SUGGESTIONS,
  sendShopChatMessage,
  type ChatHistoryTurn,
} from "@/lib/tailor-knowledge";
import { WhatsAppIcon } from "@/components/WhatsAppFloatingButton";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export interface TailorChatModalProps {
  open: boolean;
  onClose: () => void;
  onBookFromChat?: (designNote: string) => void;
}

const WELCOME_MESSAGE =
  "Assalam o Alaikum! Main New Stylish Ladies Tailor ka assistant hoon. Aap Roman Urdu mein pooch sakti hain ke konsa suit banega ya silai ke kitne paise lagenge.";

export const TailorChatModal: React.FC<TailorChatModalProps> = ({
  open,
  onClose,
  onBookFromChat,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "assistant", content: WELCOME_MESSAGE },
  ]);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const openRef = useRef(open);
  openRef.current = open;
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;

    setMessages([{ id: "welcome", role: "assistant", content: WELCOME_MESSAGE }]);
    setDraft("");
    setIsTyping(false);

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onEsc);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, open]);

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim().slice(0, 500);
    if (!clean || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    };

    const conversationWindow: ChatHistoryTurn[] = [
      ...messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content.slice(0, 500) })),
      { role: "user" as const, content: clean },
    ].slice(-12);

    setMessages((prev) => [...prev, userMsg]);
    setDraft("");
    setIsTyping(true);

    const res = await sendShopChatMessage(conversationWindow);

    if (!openRef.current) return;
    setIsTyping(false);

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: res.reply,
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(draft);
  };

  if (!open || typeof document === "undefined") return null;

  const lastUserQuestion =
    [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Roman Urdu Chat Assistant"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#EAF5FC]/85 p-3 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#D3E9F6] bg-[#FFFFFF] text-[#16344A] shadow-[0_8px_24px_rgba(22,52,74,0.08)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimalist Sky Blue Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#D3E9F6] bg-[#FFFFFF] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D3E9F6] bg-[#EAF5FC] sm:h-14 sm:w-14">
              <TailorAssistant3D
                imageSrc="/images/tailor-assistant.png"
                mood={isTyping ? "replying" : "thinking"}
                sizePx={48}
                interactiveTilt={false}
              />
            </div>
            <div>
              <span className="inline-flex items-center rounded-md border border-[#D3E9F6] bg-[#EAF5FC] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5E7F96]">
                New Stylish Ladies Tailor
              </span>
              <h3 className="mt-1 font-instrument-serif text-xl text-[#16344A] sm:text-2xl">
                Roman Urdu Chat Assistant
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Band Karein"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D3E9F6] bg-[#EAF5FC] text-[#16344A] transition-colors hover:bg-[#D3E9F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sky Blue Tinted Chat History Area */}
        <div className="flex-1 space-y-3 overflow-y-auto bg-[#F3FAFE] px-4 py-4 sm:px-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed sm:text-sm ${
                  msg.role === "user"
                    ? "rounded-br-sm bg-[#4AA8DD] text-white"
                    : "rounded-bl-sm border border-[#D3E9F6] bg-[#FFFFFF] text-[#16344A]"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div
                aria-live="polite"
                className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#D3E9F6] bg-[#FFFFFF] px-4 py-2.5 text-xs text-[#5E7F96]"
              >
                <span>Jawab likh raha hai</span>
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4AA8DD]" />
                <span
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4AA8DD]"
                  style={{ animationDelay: "120ms" }}
                />
                <span
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4AA8DD]"
                  style={{ animationDelay: "240ms" }}
                />
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* 5 Quick-Question Chips, Input & Actions */}
        <div className="border-t border-[#D3E9F6] bg-[#FFFFFF] px-4 py-3 sm:px-6 sm:py-4">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {CHAT_SUGGESTIONS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isTyping}
                onClick={() => void sendMessage(prompt)}
                className="rounded-full border border-[#D3E9F6] bg-[#EAF5FC] px-3 py-1 text-[11px] font-medium text-[#16344A] transition-colors hover:border-[#4AA8DD] hover:bg-[#4AA8DD] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              maxLength={500}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Roman Urdu mein apna sawal likhein..."
              aria-label="Apna sawal likhein"
              className="h-11 min-w-0 flex-1 rounded-full border border-[#D3E9F6] bg-[#F3FAFE] px-4 text-xs text-[#16344A] placeholder-[#5E7F96] transition-colors focus:border-[#4AA8DD] focus:outline-none focus:ring-2 focus:ring-[#4AA8DD]/25 sm:text-sm"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isTyping}
              aria-label="Sawal bhejein"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#4AA8DD] px-5 text-xs font-medium text-white transition-colors hover:bg-[#1F77AD] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <span>Bhejein</span>
              <SendHorizontal className="h-4 w-4" />
            </button>
          </form>

          {/* Direct Booking / WhatsApp Follow-Up */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 border-t border-[#D3E9F6] pt-3">
            {onBookFromChat && (
              <button
                type="button"
                onClick={() => {
                  onBookFromChat(lastUserQuestion || "Custom Suit Inquiry");
                  onClose();
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#4AA8DD] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1F77AD]"
              >
                Order form par jayein
              </button>
            )}
            <a
              href={buildWhatsAppUrl(
                `Assalam o Alaikum Muhammad Salman Khan mujhe ${
                  lastUserQuestion ? lastUserQuestion : "suit silai"
                } ke baray mein rabta karna hai`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#22A559] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1B8A49]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp 03062573751
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
