import React from "react";
import FuzzyCritterFooter, {
  type Critter,
  type FooterColumn,
} from "@/components/ui/fuzzy-critter-footer";
import {
  buildWhatsAppUrl,
  SHOP_ADDRESS,
  SHOP_OWNER_NAME,
  SHOP_WHATSAPP_LOCAL,
} from "@/lib/whatsapp";

const CUTOO_CRITTERS: Critter[] = [
  {
    shape: "cube",
    image: "/images/footer-cutoo/1.png",
    colors: ["#94D3C9", "#D1EFE9"],
    eyes: "pills",
    size: 1.32,
  },
  {
    shape: "flower",
    image: "/images/footer-cutoo/2.png",
    colors: ["#B83A52", "#E88B9D"],
    eyes: "short",
    size: 1.15,
  },
  {
    shape: "cloud",
    image: "/images/footer-cutoo/3.png",
    colors: ["#B8A2DC", "#E4DAF5"],
    eyes: "dashes",
    size: 1.18,
  },
  {
    shape: "triangle",
    image: "/images/footer-cutoo/4.png",
    colors: ["#ECA378", "#FAD6BE"],
    eyes: "short",
    size: 1.16,
  },
  {
    shape: "bean",
    image: "/images/footer-cutoo/5.png",
    colors: ["#8AA4D6", "#CBD8F2"],
    eyes: "big",
    size: 1.15,
  },
];

export const Footer: React.FC = () => {
  const directWhatsappUrl = buildWhatsAppUrl(
    "Assalam o Alaikum Muhammad Salman Khan mujhe ladies suit silai ke baray mein rabta karna hai"
  );

  const columns: FooterColumn[] = [
    {
      title: "Services",
      links: [
        { label: "Stitching", href: "#services" },
        { label: "Cutting", href: "#services" },
        { label: "Alteration", href: "#services" },
        { label: "Embroidery", href: "#services" },
      ],
    },
    {
      title: "Explore",
      links: [
        { label: "Home", href: "#home" },
        { label: "Our Suit", href: "#our-suit" },
        { label: "About", href: "#about" },
        { label: "Our Work", href: "#our-work" },
        { label: "Team", href: "#team" },
        { label: "Pricing", href: "#pricing" },
      ],
    },
    {
      title: "Shop Address",
      links: [
        { label: SHOP_OWNER_NAME, href: "#about" },
        { label: SHOP_WHATSAPP_LOCAL, href: directWhatsappUrl, external: true },
        { label: "Hussianabad Block 2 FB area", href: "#contact" },
        { label: "Near Suffah Masjid", href: "#contact" },
      ],
    },
  ];

  return (
    <FuzzyCritterFooter
      wordmark="Stitching"
      name="New Stylish Ladies Tailor"
      tagline={`Owner ${SHOP_OWNER_NAME} . ${SHOP_WHATSAPP_LOCAL} . ${SHOP_ADDRESS}`}
      columns={columns}
      legal={[
        { label: `WhatsApp ${SHOP_WHATSAPP_LOCAL}`, href: directWhatsappUrl, external: true },
        { label: "Contact Us", href: "#contact" },
      ]}
      copyright="New Stylish Ladies Tailor . 1999 Se Silai Ka Bharosa"
      critters={CUTOO_CRITTERS}
      bounce={0.34}
      wind={1}
      density={1}
      sound={true}
      curve={true}
      idleHops={true}
    />
  );
};
