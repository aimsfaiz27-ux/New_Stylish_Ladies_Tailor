"use client";

import React, { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import HeroAtelierScene from "@/components/ui/hero-atelier-scene";

export interface NavLink {
  label: string;
  href: string;
  isActive?: boolean;
}

export interface ResponsiveHeroBannerProps {
  logoUrl?: string;
  brandName?: string;
  navLinks?: NavLink[];
  ctaButtonText?: string;
  ctaButtonHref?: string;
}

const DEFAULT_NAV_LINKS: NavLink[] = [
  { label: "Home", href: "#home", isActive: true },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Our Work", href: "#our-work" },
  { label: "Team", href: "#team" },
  { label: "Contact Us", href: "#contact" },
];

const ResponsiveHeroBanner: React.FC<ResponsiveHeroBannerProps> = ({
  logoUrl = "/images/logo-mark.png",
  brandName = "New Stylish Ladies Tailor",
  navLinks = DEFAULT_NAV_LINKS,
  ctaButtonText = "Suit Book Karein",
  ctaButtonHref = "#contact",
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <section
      id="home"
      className="relative isolate w-full bg-[#FAF7F2] text-[#241114]"
    >
      {/* Preserved Offwhite & Burgundy Header with Right-Biased Nav Pill */}
      <header className="relative z-30 mx-auto max-w-7xl px-6 pb-4 pt-5">
        <div className="flex items-center justify-between gap-4">
          <a
            href="#home"
            className="inline-flex shrink-0 items-center gap-3 rounded-xl py-1 pr-2 transition-opacity hover:opacity-85"
          >
            <img
              src={logoUrl}
              alt={brandName}
              className="h-12 w-auto object-contain"
            />
            <div className="flex flex-col leading-tight">
              <span className="font-instrument-serif text-xl tracking-wide text-[#4A1C24] sm:text-2xl">
                New Stylish
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#664C50]">
                Ladies Tailor
              </span>
            </div>
          </a>

          <nav
            className="hidden items-center lg:ml-auto lg:mr-4 lg:flex xl:mr-6"
            aria-label="Primary navigation"
          >
            <div className="flex items-center gap-1 whitespace-nowrap rounded-full bg-[#F3ECE2] p-1.5 ring-1 ring-[#4A1C24]/15">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    link.isActive
                      ? "bg-[#FAF7F2] text-[#4A1C24] ring-1 ring-[#4A1C24]/15"
                      : "text-[#43282C] hover:text-[#4A1C24]"
                  }`}
                >
                  {link.label}
                </a>
              ))}
              <a
                href={ctaButtonHref}
                className="ml-1 inline-flex items-center gap-2 rounded-full bg-[#4A1C24] px-4 py-2 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5D252F]"
              >
                {ctaButtonText}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F3ECE2] text-[#4A1C24] ring-1 ring-[#4A1C24]/20 transition-colors hover:bg-[#EAE1D4] lg:hidden"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="mt-4 rounded-2xl bg-[#F3ECE2] p-4 ring-1 ring-[#4A1C24]/15 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    link.isActive
                      ? "bg-[#FAF7F2] text-[#4A1C24]"
                      : "text-[#43282C] hover:bg-[#FAF7F2]/60 hover:text-[#4A1C24]"
                  }`}
                >
                  {link.label}
                </a>
              ))}
              <a
                href={ctaButtonHref}
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#4A1C24] px-4 py-3 text-sm font-medium text-[#FAF7F2]"
              >
                {ctaButtonText}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </nav>
          </div>
        )}
      </header>

      {/* Interactive 3D Atelier Hero Image Scene (zero overlaid text) */}
      <div className="relative z-10 pb-2">
        <HeroAtelierScene />
      </div>
    </section>
  );
};

export default ResponsiveHeroBanner;
