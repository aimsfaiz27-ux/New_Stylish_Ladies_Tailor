import type { RailGarment } from "@/components/ui/product-rail-gallery";

export type GarmentCategoryKey =
  | "kameez"
  | "saree"
  | "gala"
  | "shalwar"
  | "dupatta"
  | "maxi";

export interface CatalogItem extends RailGarment {
  category: GarmentCategoryKey;
  /** Secondary photo shown on hover (e.g. draped model view for sarees). */
  hoverImage?: string;
}

export interface GarmentCategoryMeta {
  key: GarmentCategoryKey;
  label: string;
  romanSubtitle: string;
  countLabel: string;
  items: CatalogItem[];
}

const HANGER_KAMEEZ: CatalogItem[] = [
  {
    id: "kameez-1",
    category: "kameez",
    name: "Ivory Chikankari Kurta",
    image: "/images/garments/kameez/1.png",
    description: "Safed aur ivory dhage ki chikankari ke sath notch gala aur seedhi aaramdeh cutting.",
    details: [
      "Cotton ya lawn fabric ke liye behtareen",
      "Notch neckline aur safai se silai shuda chak",
      "Baazu aur daaman par lace ya piping ki sahulat",
    ],
  },
  {
    id: "kameez-2",
    category: "kameez",
    name: "Sabz Sunehri Kadhai Kurta",
    image: "/images/garments/kameez/2.png",
    description: "Gehra sabz kapda aur sunehri resham kadhai wala gala jo mehfilon ke liye khas hai.",
    details: [
      "Silk ya karandi par shaandar finishing",
      "Gale aur daaman par mukammal embroidery fitting",
      "Customer ke naap ke mutabiq tailored baazu",
    ],
  },
  {
    id: "kameez-3",
    category: "kameez",
    name: "Mustard Patti Gala Kurta",
    image: "/images/garments/kameez/3.png",
    description: "Peela mustard suit button patti gala aur geometric embroidery border ke sath.",
    details: [
      "Din ke function aur casual wear ke liye",
      "Button patti aur neat shoulder fitting",
      "Kisi bhi rang mein order par tayyar hota hai",
    ],
  },
  {
    id: "kameez-4",
    category: "kameez",
    name: "Kaala Velvet Zardozi Kurta",
    image: "/images/garments/kameez/4.png",
    description: "Kaala velvet kapda aur sunehri tilla kadhai jo shaadi aur raat ki dawat mein khub jachta hai.",
    details: [
      "Velvet aur bhari kapde ki mahir cutting",
      "Astar aur facing ke sath mazboot silai",
      "Daaman aur baazu par bhari border finishing",
    ],
  },
  {
    id: "kameez-5",
    category: "kameez",
    name: "Gulabi Lace Work Kameez",
    image: "/images/garments/kameez/5.png",
    description: "Halka gulabi rang aur safed crochet lace work daaman aur sleeves ke kinaron par.",
    details: [
      "Summer lawn aur swiss voile ke liye munasib",
      "Scallop lace ki safai se joint stitching",
      "Seedha aur modern boutique silhouette",
    ],
  },
  {
    id: "kameez-6",
    category: "kameez",
    name: "Offwhite Maroon Booti Kurta",
    image: "/images/garments/kameez/6.png",
    description: "Offwhite base par maroon booti aur matching piping wala gala aur daaman.",
    details: [
      "Printed ya block print suits ki aala silai",
      "Contrast maroon piping aur clean slits",
      "Rozana pehenne ke liye halka aur paayedar",
    ],
  },
  {
    id: "kameez-7",
    category: "kameez",
    name: "Neela Silk Resham Kurta",
    image: "/images/garments/kameez/7.png",
    description: "Gehra neela silk kurta aur gale ke gird sunehri resham ki baarik kadhai.",
    details: [
      "Raw silk aur jamawar fabric ke liye ideal",
      "Round slit neckline aur fitted sleeves",
      "Inner lining ke sath mukammal finishing",
    ],
  },
  {
    id: "kameez-8",
    category: "kameez",
    name: "Surkh Ghair Daar Kurti",
    image: "/images/garments/kameez/8.png",
    description: "Surkh rang ki flared short kurti choti sunehri booti aur neat kamar fitting ke sath.",
    details: [
      "Frock ya A line cutting style",
      "Trouser ya gharara ke sath behtareen jodi",
      "Back keyhole button aur piped hem",
    ],
  },
  {
    id: "kameez-9",
    category: "kameez",
    name: "Lilac Scallop Chikankari",
    image: "/images/garments/kameez/9.png",
    description: "Halka jaamni rang aur tone on tone safed kadhai ke sath scalloped daaman.",
    details: [
      "Eid aur dawat ke liye nafees choice",
      "Cutwork scalloped sleeves aur daaman",
      "Har size mein accurate shoulder drop",
    ],
  },
  {
    id: "kameez-10",
    category: "kameez",
    name: "Badami Collar Gala Kurta",
    image: "/images/garments/kameez/10.png",
    description: "Badami rang mein stand collar gala aur baarik traditional motif kadhai.",
    details: [
      "Office aur smart formal wear style",
      "Stand collar aur button placket silai",
      "Bina jhol ke seedhi finishing",
    ],
  },
];

const EXTRA_STUDIO_KAMEEZ: CatalogItem[] = [
  {
    id: "kameez-studio-1",
    category: "kameez",
    name: "Jaamni Zardozi Bridal Kameez",
    image: "/images/catalog/kameez/1.webp",
    description: "Gehra jaamni raw silk par bhari sunehri zardozi jaal aur kairi daaman kadhai.",
    details: [
      "Formal aur walima events ke liye shandar",
      "Full silk lining aur embroidered cuffs",
      "Customer ke naap par mukammal tayyar",
    ],
  },
  {
    id: "kameez-studio-2",
    category: "kameez",
    name: "Navy Velvet Gold Zari Kameez",
    image: "/images/catalog/kameez/2.webp",
    description: "Gehra neela velvet kapda sunehri bel booti aur bhari gala embroidery ke sath.",
    details: [
      "Sardiyon ki shaadiyon ke liye royal style",
      "Neat chak aur astar finishing",
      "Heavy border sleeves cutting",
    ],
  },
  {
    id: "kameez-studio-3",
    category: "kameez",
    name: "Emerald Heavy Resham Kurta",
    image: "/images/catalog/kameez/3.webp",
    description: "Gehra sabz kapda aur mukammal front sunehri zari kadhai ke sath seedhi shirt.",
    details: [
      "Mehndi aur dawat ke liye pasandeeda",
      "Gale aur daaman ka barabar balance",
      "Silai aur finishing mukammal safai se",
    ],
  },
  {
    id: "kameez-studio-4",
    category: "kameez",
    name: "Burgundy Maroon Gold Neck Kurta",
    image: "/images/catalog/kameez/4.webp",
    description: "Burgundy maroon silk shirt jis ke gale baazu aur daaman par sunehri kadhai hai.",
    details: [
      "Sada aur elegant formal silai",
      "Notch neckline aur zari border sleeves",
      "Har rang ke kapde mein order par tayyar",
    ],
  },
  {
    id: "kameez-studio-5",
    category: "kameez",
    name: "Safed Chikankari Scallop Kurta",
    image: "/images/catalog/kameez/5.webp",
    description: "Pure safed chikankari kairi kaam aur scallop cutwork daaman ke sath aaramdeh kurta.",
    details: [
      "Garmiyon aur Jummah Eid ke liye behtareen",
      "Keyhole neckline aur cutwork sleeves",
      "Lawn aur cotton par shandar fitting",
    ],
  },
  {
    id: "kameez-studio-6",
    category: "kameez",
    name: "Teal Stand Collar Zari Kurta",
    image: "/images/catalog/kameez/6.webp",
    description: "Gehra firozi teal rang stand collar gala aur baarik sunehri baazu border ke sath.",
    details: [
      "Smart boutique stand collar cutting",
      "Neat slit aur balanced shoulder drop",
      "Daily aur semi formal pehenne ke liye",
    ],
  },
  {
    id: "kameez-studio-7",
    category: "kameez",
    name: "Badami Self Embroidery Kurta",
    image: "/images/catalog/kameez/7.webp",
    description: "Halka badami beige kapda jis par tone on tone dhage ki kadhai aur loop buttons hain.",
    details: [
      "Sada aur baawaqar office wear look",
      "Scallop border daaman aur baazu",
      "Lining ke sath ya bagair tayyar",
    ],
  },
  {
    id: "kameez-studio-8",
    category: "kameez",
    name: "Gulabi Cotton Crochet Kurta",
    image: "/images/catalog/kameez/8.webp",
    description: "Naram gulabi rang ka kurta jis par crochet lace daaman aur sleeves par lagi hai.",
    details: [
      "Halki aur thandi garmi ke kapde ki silai",
      "Joint lace ki safai se finishing",
      "Aaramdeh straight fit cutting",
    ],
  },
  {
    id: "kameez-studio-10",
    category: "kameez",
    name: "Cream Coral Floral Kurta",
    image: "/images/catalog/kameez/10.webp",
    description: "Offwhite base par surkh phoolon ka print aur gale par patti border design.",
    details: [
      "Lawn aur linen print suit ke liye ideal",
      "Pattern match karte hue safai se silai",
      "Rozmarrah pehenne ke liye behtareen",
    ],
  },
  {
    id: "kameez-studio-11",
    category: "kameez",
    name: "Sage Minimalist Notch Kurta",
    image: "/images/catalog/kameez/11.webp",
    description: "Sada pista sage cotton kurta clean notch gale aur seedhay chaak ke sath.",
    details: [
      "Sada aur classical rozana silai",
      "Seedhi silai aur neat hem turning",
      "Har size ke naap par fori tayyar",
    ],
  },
  {
    id: "kameez-studio-12",
    category: "kameez",
    name: "Sage Floral Lace Frock",
    image: "/images/catalog/kameez/12.webp",
    description: "Pista sabz phoolon wali frock jis ke gher aur baazu par safed lace aur moti lage hain.",
    details: [
      "Kaliyon aur gathers wali flared cutting",
      "Gale par button patti aur lace finishing",
      "Garmiyon ki dawat ke liye khoobsurat",
    ],
  },
  {
    id: "kameez-studio-13",
    category: "kameez",
    name: "Black Gold Paisley Anarkali",
    image: "/images/catalog/kameez/13.webp",
    description: "Kaala kapda aur bhari sunehri kairi kadhai ke sath moti kinari wali anarkali frock.",
    details: [
      "Barat aur raat ke functions ka shahkar",
      "Kamar fitting aur wide flare cutting",
      "Tassels aur moti lace border work",
    ],
  },
  {
    id: "kameez-studio-14",
    category: "kameez",
    name: "Peach Chikankari Lace Frock",
    image: "/images/catalog/kameez/14.webp",
    description: "Halka peach chikankari kapda safed crochet lace sleeves aur gher border ke sath.",
    details: [
      "Naram aaramdeh summer frock cutting",
      "Keyhole gala aur kamar gathers",
      "Har umar ke liye munasib design",
    ],
  },
  {
    id: "kameez-studio-15",
    category: "kameez",
    name: "Navy Floral White Lace Frock",
    image: "/images/catalog/kameez/15.webp",
    description: "Gehra neela phoolon wala print safed scalloped lace gale aur gher ke sath.",
    details: [
      "Crisp flared skirt aur fitted bodice",
      "Safed joint lace aur scalloped daaman",
      "Casual aur festive dono mauqon ke liye",
    ],
  },
  {
    id: "kameez-studio-16",
    category: "kameez",
    name: "Mustard Block Print Lace Frock",
    image: "/images/catalog/kameez/16.webp",
    description: "Peela mustard block print aur safed lace patti gale baazu aur gher ke sath.",
    details: [
      "Mayoun aur din ke functions ke liye khas",
      "Pleated waist aur khula ghair",
      "Safai se lock shuda androoni silai",
    ],
  },
  {
    id: "kameez-studio-17",
    category: "kameez",
    name: "Ivory Gold Kalidar Frock",
    image: "/images/catalog/kameez/17.webp",
    description: "Offwhite kalidar frock sunehri booti aur bhari border gher ke sath.",
    details: [
      "Nikah aur Eid ke liye shahi choice",
      "Gale par tassel dori aur zari border",
      "Astar ke sath neat finishing",
    ],
  },
  {
    id: "kameez-studio-18",
    category: "kameez",
    name: "Dusty Mauve Embroidered Frock",
    image: "/images/catalog/kameez/18.webp",
    description: "Halka gulabi mauve net par phoolon ki kadhai aur sheer baazu wali frock.",
    details: [
      "Engagement aur walima ke liye ideal",
      "Fitted bodice aur khula soft flare",
      "Custom lining ke sath tayyar",
    ],
  },
  {
    id: "kameez-studio-19",
    category: "kameez",
    name: "Powder Blue Chikankari Frock",
    image: "/images/catalog/kameez/19.webp",
    description: "Aasmani chikankari frock lace patti gala aur scalloped gher border ke sath.",
    details: [
      "Thanda aur halka summer boutique look",
      "Front placket buttons aur lace cuffs",
      "Accurate fitting aur safai",
    ],
  },
  {
    id: "kameez-studio-20",
    category: "kameez",
    name: "Bottle Green Brocade Frock",
    image: "/images/catalog/kameez/20.webp",
    description: "Gehra sabz kapda aur bhari sunehri brocade jaal wali shahi flared frock.",
    details: [
      "Mehndi aur shadi biyah ka behtareen joda",
      "Kaliyon ki barabar silai aur zari border",
      "Full lining aur neat neck piping",
    ],
  },
  {
    id: "kameez-studio-21",
    category: "kameez",
    name: "Ivory Black Botanical Frock",
    image: "/images/catalog/kameez/21.webp",
    description: "Safed base par kaale phoolon ka print aur button patti wali modern frock.",
    details: [
      "Modern aur classic contrast design",
      "Black piping aur full flared gher",
      "Har size ke mutabiq custom tayyar",
    ],
  },
];

export const SAREE_ITEMS: CatalogItem[] = [
  {
    id: "saree-1",
    category: "saree",
    name: "Mustard Gold Banarasi Saree",
    image: "/images/catalog/saree/1.webp",
    hoverImage: "/images/catalog/saree/11.webp",
    description: "Peela mustard banarasi silk saree aur embroidered blouse. Hover par draped model look dekhein.",
    details: [
      "Custom blouse cutting aur padded fitting",
      "Pallu tassels aur fall pico mukammal",
      "Pre pleated saree stitching ki sahulat bhi maujood hai",
    ],
  },
  {
    id: "saree-2",
    category: "saree",
    name: "Ivory Scallop Organza Saree",
    image: "/images/catalog/saree/2.webp",
    hoverImage: "/images/catalog/saree/12.webp",
    description: "Offwhite organza par cutwork scallop border aur tailored embroidered blouse.",
    details: [
      "Sweetheart gala aur short fitted blouse",
      "Kinaron par moti tassels aur scallop setting",
      "Nikah aur reception ke liye nafees look",
    ],
  },
  {
    id: "saree-3",
    category: "saree",
    name: "Rust Copper Woven Silk Saree",
    image: "/images/catalog/saree/3.webp",
    hoverImage: "/images/catalog/saree/13.webp",
    description: "Tamba rust rang ki banarasi silk saree aur matching border blouse.",
    details: [
      "Classic round neck tailored blouse",
      "Clean pleats fall aur double hem finishing",
      "Har kad ke mutabiq saree fall setting",
    ],
  },
  {
    id: "saree-4",
    category: "saree",
    name: "Royal Navy Silver Zari Saree",
    image: "/images/catalog/saree/4.webp",
    hoverImage: "/images/catalog/saree/14.webp",
    description: "Gehra neela silk aur chandi zari border ke sath deep neck blouse.",
    details: [
      "Chandi border aur matching latkan tassels",
      "Back hook aur zip blouse option",
      "Raat ki taqreebat ke liye shandar",
    ],
  },
  {
    id: "saree-5",
    category: "saree",
    name: "Deep Plum Gold Zari Saree",
    image: "/images/catalog/saree/5.webp",
    hoverImage: "/images/catalog/saree/15.webp",
    description: "Gehra jaamni silk par sunehri kadhai wala border aur fitted embroidered blouse.",
    details: [
      "Princess cut padded blouse stitching",
      "Heavy pallu border aur fine fall",
      "Custom sleeves length option",
    ],
  },
  {
    id: "saree-6",
    category: "saree",
    name: "Emerald Forest Banarasi Saree",
    image: "/images/catalog/saree/6.webp",
    hoverImage: "/images/catalog/saree/16.webp",
    description: "Gehra sabz katan silk saree sunehri border aur classic short sleeve blouse ke sath.",
    details: [
      "Rich emerald drape aur neat pleats",
      "Blouse mein astar aur clean piping",
      "Dawat aur mehfilon ka pasandeeda rang",
    ],
  },
  {
    id: "saree-7",
    category: "saree",
    name: "Champagne Tissue Gold Saree",
    image: "/images/catalog/saree/7.webp",
    hoverImage: "/images/catalog/saree/17.webp",
    description: "Sunehri tissue silk saree geometric checks aur embroidered blouse ke sath.",
    details: [
      "Tissue fabric ki mahirana finishing",
      "Tassel pallu aur structured blouse",
      "Walima aur festive events ke liye ideal",
    ],
  },
  {
    id: "saree-8",
    category: "saree",
    name: "Espresso Brown Brocade Saree",
    image: "/images/catalog/saree/8.webp",
    hoverImage: "/images/catalog/saree/18.webp",
    description: "Gehra coffee brown brocade saree tamba rang zari border aur fitted blouse ke sath.",
    details: [
      "Unique espresso tone aur crisp pleats",
      "Custom neck design blouse tailoring",
      "Bina silwat ke clean press finishing",
    ],
  },
  {
    id: "saree-9",
    category: "saree",
    name: "Jet Black Sequin Net Saree",
    image: "/images/catalog/saree/9.webp",
    hoverImage: "/images/catalog/saree/19.webp",
    description: "Kaali chiffon net saree par baarik sitara kaam aur embroidered lace border.",
    details: [
      "Party wear lightweight drape",
      "Designer blouse aur scallop finishing",
      "Pre stitched ready to wear option",
    ],
  },
  {
    id: "saree-10",
    category: "saree",
    name: "Burgundy Maroon Zari Saree",
    image: "/images/catalog/saree/10.webp",
    hoverImage: "/images/catalog/saree/20.webp",
    description: "Gehra burgundy maroon silk par sunehri phoolon ka jaal aur matching blouse.",
    details: [
      "Bridal aur formal reception choice",
      "Tassel pallu aur silk lined blouse",
      "Mukammal naap par master cutting",
    ],
  },
];

export const SHALWAR_ITEMS: CatalogItem[] = [
  {
    id: "shalwar-1",
    category: "shalwar",
    name: "Classic Patiala Shalwar",
    image: "/images/garments/shalwar/1.png",
    description: "Khuli chunn aur aaramdeh gher wali riwayati patiala shalwar.",
    details: ["Mukammal belt aur neat pleats", "Bakarum paancha aur mazboot silai", "Har qism ke lawn aur cotton par tayyar"],
  },
  {
    id: "shalwar-2",
    category: "shalwar",
    name: "Kadhai Paancha Shalwar",
    image: "/images/garments/shalwar/2.png",
    description: "Belt aur paanchay par baarik kadhai wali khubsurat riwayati shalwar.",
    details: ["Kameez se match kadhai ya lace work", "Aaramdeh kamar aur clean fall", "Formal aur Eid suits ke liye khas"],
  },
  {
    id: "shalwar-3",
    category: "shalwar",
    name: "Lace Tulip Shalwar",
    image: "/images/garments/shalwar/3.png",
    description: "Overlap style tulip shalwar jis ke kinaron par nafees lace lagi hai.",
    details: ["Short kurti aur A line shirts ke sath khub jachti hai", "Bina khinchav ke curved overlap cutting", "Scallop lace ki baarik silai"],
  },
  {
    id: "shalwar-4",
    category: "shalwar",
    name: "Tailored Straight Trouser",
    image: "/images/garments/shalwar/4.png",
    description: "Front pleats aur clean crease wali modern straight tailored trouser.",
    details: ["Waistband aur zip fitting ke sath", "Long shirt aur kurta dono ke sath behtareen", "Shape barqarar rakhne wali cutting"],
  },
  {
    id: "shalwar-5",
    category: "shalwar",
    name: "Dhoti Pleated Shalwar",
    image: "/images/garments/shalwar/5.png",
    description: "Gehri drapping pleats aur kadhai wale fitted paanchay ke sath dhoti shalwar.",
    details: ["Mehndi aur taqreebat ke liye stylish look", "Har pleat ka barabar faasla aur fall", "Embroidered cuff aur neat hem"],
  },
  {
    id: "shalwar-6",
    category: "shalwar",
    name: "Wide Palazzo Trouser",
    image: "/images/garments/shalwar/6.png",
    description: "Khulay flare aur seedhe fall wala palazzo trouser jo har mausam mein aaram deta hai.",
    details: ["Chiffon silk aur lawn ke liye ideal", "Chauray paanchay aur invisible hem stitch", "Half elastic aur flat front waist option"],
  },
  {
    id: "shalwar-7",
    category: "shalwar",
    name: "Embroidered Hem Capri",
    image: "/images/garments/shalwar/7.png",
    description: "Slim fit capri pant jis ke paanchay par phoolon ki nafees kadhai hai.",
    details: ["Ankle length perfect fitting", "Side slit ya button detailing ki sahulat", "Har qism ke kapde par silai dastiyab"],
  },
  {
    id: "shalwar-8",
    category: "shalwar",
    name: "Cutwork Lace Palazzo",
    image: "/images/garments/shalwar/8.png",
    description: "Double lace patti aur scalloped border ke sath khula designer palazzo.",
    details: ["Joint lace aur organza patti ki sahulat", "Festive suits ko mukammal look deta hai", "Safai se lock shuda androoni silai"],
  },
  {
    id: "shalwar-9",
    category: "shalwar",
    name: "Jaali Cutwork Trouser",
    image: "/images/garments/shalwar/9.png",
    description: "Geometric jaali border aur straight smart fitting wala cigarette trouser.",
    details: ["Precision cutwork paancha", "Daily aur formal dono pehenne ke liye", "Munasib height aur fit ke mutabiq tayyar"],
  },
  {
    id: "shalwar-10",
    category: "shalwar",
    name: "Baggy Cuff Shalwar",
    image: "/images/garments/shalwar/10.png",
    description: "Naram elastic waist aur gathered cuff wali hawa daar aaramdeh shalwar.",
    details: ["Aaramdeh aur modern fusion cut", "Gathered ankle cuff finishing", "Ghar aur safar dono ke liye behtareen"],
  },
];

export const DUPATTA_ITEMS: CatalogItem[] = [
  {
    id: "dupatta-1",
    category: "dupatta",
    name: "Ivory Scallop Organza",
    image: "/images/garments/dupatta/1.png",
    description: "Chaaron taraf sunehri cutwork scallop border wala halka organza dupatta.",
    details: ["Fine scallop finishing bina dhage nikle", "Pallu aur matha patti par neat setting", "Ivory aur pastel suits ke sath match"],
  },
  {
    id: "dupatta-2",
    category: "dupatta",
    name: "Burgundy Banarasi Dupatta",
    image: "/images/garments/dupatta/2.png",
    description: "Gehra burgundy aur sunehri brocade jaal wala shahi banarasi dupatta.",
    details: ["Shameez ya silk palta border ke sath", "Bridal aur walima suits ka behtareen jor", "Mazboot edging jo kharab nahi hoti"],
  },
  {
    id: "dupatta-3",
    category: "dupatta",
    name: "Gulabi Lace Chiffon",
    image: "/images/garments/dupatta/3.png",
    description: "Naram gulabi chiffon dupatta baarik booti aur chaar taraf lace patti ke sath.",
    details: ["Pure crinkle chiffon ki safai se palta silai", "Bina sikre seedhe kinare", "Casual aur semi formal jodon ke liye"],
  },
  {
    id: "dupatta-4",
    category: "dupatta",
    name: "Rangeen Phulkari Shawl",
    image: "/images/garments/dupatta/4.png",
    description: "Rangeen resham ke dhagon se bhari riwayati phulkari kadhai wala dupatta.",
    details: ["Sada suits ko shahi look deta hai", "Kinaron par matching piping aur finishing", "Mehndi aur festive events ke liye pasandeeda"],
  },
  {
    id: "dupatta-5",
    category: "dupatta",
    name: "Bandhani Gota Kinari",
    image: "/images/garments/dupatta/5.png",
    description: "Peela aur rani pink bandhani dupatta sunehri gota kinari ke sath.",
    details: ["Gota patti aur kiran lagane ki sahulat", "Dholki aur mayoun ke liye khas", "Rang aur kapde ke mutabiq finishing"],
  },
  {
    id: "dupatta-6",
    category: "dupatta",
    name: "Beige Block Print Tassels",
    image: "/images/garments/dupatta/6.png",
    description: "Offwhite cotton shawl block print border aur hath se lage tassels ke sath.",
    details: ["Hath ke bane tassels aur pico", "Lawn aur khaddar suits ke sath shandar", "Har mausam mein pehenne ke qabil"],
  },
  {
    id: "dupatta-7",
    category: "dupatta",
    name: "Pista Floral Net Dupatta",
    image: "/images/garments/dupatta/7.png",
    description: "Halka pista net dupatta jis par rang birangi phoolon ki kadhai aur scallop edge hai.",
    details: ["Delicate net par mahirana finishing", "Tissue ya silk facing ka option", "Nikah aur din ki taqreeb ke liye"],
  },
  {
    id: "dupatta-8",
    category: "dupatta",
    name: "Tamba Zari Check Dupatta",
    image: "/images/garments/dupatta/8.png",
    description: "Rust copper organza par sunehri zari ki dhariyon wala formal dupatta.",
    details: ["Crisp pallu aur double hem stitching", "Khazan aur shaadi ke mausam ke liye", "Halka wazan aur shandar chamak"],
  },
  {
    id: "dupatta-9",
    category: "dupatta",
    name: "Indigo Ajrak Dupatta",
    image: "/images/garments/dupatta/9.png",
    description: "Gehra neela riwayati block print dupatta nafees border design ke sath.",
    details: ["Suti aur khaddar mein mukammal finishing", "Sada ya embroidered kurta ke sath khub jachta hai", "Paayedar silai aur kinara"],
  },
  {
    id: "dupatta-10",
    category: "dupatta",
    name: "Surkh Dulhan Net Dupatta",
    image: "/images/garments/dupatta/10.png",
    description: "Gehra surkh bridal net dupatta chauri kiran lace aur sunehri matha patti ke sath.",
    details: ["Bridal sar par set hone wala wazan aur lace", "Zardozi aur kiran ki mahirana lagai", "Custom lambaai aur chaurai mein tayyar"],
  },
];

export const MAXI_ITEMS: CatalogItem[] = [
  {
    id: "maxi-1",
    category: "maxi",
    name: "Gulabi Net Floral Maxi",
    image: "/images/garments/maxi/1.png",
    description: "Halka gulabi net par mukammal phoolon ki kadhai aur fitted sleeves wali maxi.",
    details: ["Full shamoz astar ke sath silai", "Sheer sleeves aur back keyhole button", "Walima aur engagement ke liye behtareen"],
  },
  {
    id: "maxi-2",
    category: "maxi",
    name: "Burgundy Velvet Bridal Maxi",
    image: "/images/garments/maxi/2.png",
    description: "Gehra burgundy velvet aur sunehri tilla booti aur bhari daaman kadhai wali shahi maxi.",
    details: ["16 kaliyon ka khubsurat gher", "Mazboot zip aur princess seam fitting", "Sardiyon ki shaadiyon ka shahkar"],
  },
  {
    id: "maxi-3",
    category: "maxi",
    name: "Pista Silk Kaliyon Wali Maxi",
    image: "/images/garments/maxi/3.png",
    description: "Chamkila pista raw silk par choti sunehri booti aur seedha embroidered gala.",
    details: ["Kaliyon ki precision cutting aur pressing", "Clean waistline aur lamba flare", "Har kad aur jism ke mutabiq tayyar"],
  },
  {
    id: "maxi-4",
    category: "maxi",
    name: "Neela Georgette Zari Maxi",
    image: "/images/garments/maxi/4.png",
    description: "Gehra neela georgette kapda sunehri booti aur bhari border daaman ke sath.",
    details: ["Naram fall aur mukammal inner lining", "Gale aur baazu par bhari zari patti", "Raat ki taqreebat ke liye shandar"],
  },
  {
    id: "maxi-5",
    category: "maxi",
    name: "Floral Chiffon Wrap Maxi",
    image: "/images/garments/maxi/5.png",
    description: "Phoolon ke print aur tiered ghair wali naram chiffon wrap maxi.",
    details: ["Angrakha ya V neck overlap cutting", "Kamar par fitting belt aur cuff baazu", "Halki aur aaramdeh party wear maxi"],
  },
  {
    id: "maxi-6",
    category: "maxi",
    name: "Peach Ruffle Tiered Maxi",
    image: "/images/garments/maxi/6.png",
    description: "Ruffle neckline aur teen hisson mein bane khulay ghair wali modern maxi.",
    details: ["Bareek gathers aur ruffle finishing", "Custom sleeves lagane ki sahulat bhi maujood hai", "Din ke function aur Eid ke liye khas"],
  },
  {
    id: "maxi-7",
    category: "maxi",
    name: "Mustard Gold Panel Maxi",
    image: "/images/garments/maxi/7.png",
    description: "Peela mustard silk par seedhi sunehri panel lines aur bhari daaman design.",
    details: ["Mayoun aur mehndi ke liye lajawab", "Kamar belt aur fitted bodice", "Har panel ki barabar silai"],
  },
  {
    id: "maxi-8",
    category: "maxi",
    name: "Ivory Chikankari Gown",
    image: "/images/garments/maxi/8.png",
    description: "Safed chikankari aur button patti gale wali sadgi se bharpoor lamba gown.",
    details: ["Nikah aur milad ke liye paakeeza look", "Potli buttons aur neat notch gala", "Cotton ya silk lining ka intekhab"],
  },
  {
    id: "maxi-9",
    category: "maxi",
    name: "Firozi Anarkali Maxi",
    image: "/images/garments/maxi/9.png",
    description: "Gehra firozi silk par chandi rang ki bhari kadhai aur khuli kaliyon ka gher.",
    details: ["Chandi tilla aur resham ka khoobsurat jor", "Kamar patti aur fitted sheer sleeves", "Barat aur reception ke liye pasandeeda"],
  },
  {
    id: "maxi-10",
    category: "maxi",
    name: "Jaamni Raw Silk Maxi",
    image: "/images/garments/maxi/10.png",
    description: "Gehra jaamni raw silk par gale aur daaman ki nafees sunehri kadhai.",
    details: ["Shandar fall aur wrinkle free finishing", "Deep V slit neckline aur embroidered hem", "Kisi bhi pasandeeda rang mein silai mumkin"],
  },
];

export const GALA_ITEMS: CatalogItem[] = [
  {
    id: "gala-1",
    category: "gala",
    name: "Keyhole Pearl Chikankari Gala",
    image: "/images/garments/gala/1.png",
    description: "Safed chikankari aur moti piping ke sath gol keyhole gala design jo rozmarrah aur Eid dono ke liye nafees hai.",
    details: [
      "Safai se silai shuda gol keyhole slit",
      "Chikankari aur mote moti ki piping finishing",
      "Har kameez aur kurti par aasani se tayyar",
    ],
  },
  {
    id: "gala-2",
    category: "gala",
    name: "Burgundy Zari Paan Gala",
    image: "/images/garments/gala/2.png",
    description: "Gehra burgundy raw silk par sunehri zari aur dabka work wala riwayati paan gala.",
    details: [
      "Paan shape neckline par bakarum aur piping setting",
      "Heavy formal aur bridal jodon ke liye khas",
      "Safai se lock shuda androoni facing",
    ],
  },
  {
    id: "gala-3",
    category: "gala",
    name: "Emerald Angarkha Loop Gala",
    image: "/images/garments/gala/3.png",
    description: "Sabz silk par overlap V angle gala dori piping aur fabric potli buttons ke sath.",
    details: [
      "Barabar angle par baithne wali angarkha patti",
      "Hath ke bane loop aur kapde ke potli buttons",
      "Lawn cotton aur silk har tarah ke kapde ke liye",
    ],
  },
  {
    id: "gala-4",
    category: "gala",
    name: "Rose Cutwork Boat Gala",
    image: "/images/garments/gala/4.png",
    description: "Halka gulabi organza yoke par scalloped boat neck aur resham phoolon ki kadhai.",
    details: [
      "Barabar kathi hui scalloped cutwork kinari",
      "Organza aur shamoz lining ka behtareen jor",
      "Mehfilon aur din ki taqreeb ke liye naya look",
    ],
  },
  {
    id: "gala-5",
    category: "gala",
    name: "Navy Sherwani Collar Gala",
    image: "/images/garments/gala/5.png",
    description: "Gehra neela silk par stand sherwani collar aur antique zardosi V placket.",
    details: [
      "Bina silwat ke baithne wala stand collar",
      "Mazboot V slit aur formal piping patti",
      "Office aur smart formal kurtis ke liye shandar",
    ],
  },
  {
    id: "gala-6",
    category: "gala",
    name: "Champagne Gota Kundan Gala",
    image: "/images/garments/gala/6.png",
    description: "Sunehri gota patti aur kundan kaam se saja bridal heavy gala design.",
    details: [
      "Bridal aur walima suits ke liye bhari yoke setting",
      "Sweetheart cut ke sath mukammal finishing",
      "Har size ke kandhe aur gale ke mutabiq cutting",
    ],
  },
];

export const HANGER_SAREE_ITEMS: CatalogItem[] = SAREE_ITEMS.slice(0, 6).map((item) => ({
  ...item,
  id: `rail-${item.id}`,
  image: item.hoverImage ?? item.image,
  hoverImage: item.image,
  hangerStyle: "hook",
}));

export const KAMEEZ_ITEMS: CatalogItem[] = [...HANGER_KAMEEZ, ...EXTRA_STUDIO_KAMEEZ];

/** 6 curated hanger-rail items per category so they fit cleanly inside the rail frame with zero overflow. */
export const HANGER_RAIL_CATEGORIES: GarmentCategoryMeta[] = [
  {
    key: "kameez",
    label: "Kameez",
    romanSubtitle: "Rozmarrah aur taqreebat ke liye mukhtalif styles ki nafees kameez cutting aur silai",
    countLabel: "30 Designs",
    items: HANGER_KAMEEZ.slice(0, 6),
  },
  {
    key: "shalwar",
    label: "Shalwar",
    romanSubtitle: "Har kameez ke sath match karne wali khuli shalwar trouser tulip aur palazzo designs",
    countLabel: "10 Designs",
    items: SHALWAR_ITEMS.slice(0, 6),
  },
  {
    key: "dupatta",
    label: "Dupatta",
    romanSubtitle: "Gota kiran lace palta aur kadhai ke sath har tarah ke dupatta ki mukammal finishing",
    countLabel: "10 Designs",
    items: DUPATTA_ITEMS.slice(0, 6),
  },
  {
    key: "maxi",
    label: "Maxi",
    romanSubtitle: "Bridal anarkali peshwas aur party wear lambi maxi ki mahirana cutting aur fitting",
    countLabel: "10 Designs",
    items: MAXI_ITEMS.slice(0, 6),
  },
  {
    key: "saree",
    label: "Saree",
    romanSubtitle: "Designer saree draping fall pico aur fitted embroidered blouse ki mukammal tailoring",
    countLabel: "10 Sets",
    items: HANGER_SAREE_ITEMS,
  },
  {
    key: "gala",
    label: "Gala",
    romanSubtitle: "Paan gala angarkha boat neck keyhole aur stand collar designs ki nafees silai",
    countLabel: "6 Designs",
    items: GALA_ITEMS,
  },
];

/** Full catalog categories (76 real items total) shown on the View All Collection page. */
export const FULL_CATALOG_CATEGORIES: GarmentCategoryMeta[] = [
  {
    key: "saree",
    label: "Saree",
    romanSubtitle: "Designer saree draping fall pico aur fitted embroidered blouse ki mukammal tailoring",
    countLabel: "10 Sets",
    items: SAREE_ITEMS,
  },
  {
    key: "kameez",
    label: "Kameez",
    romanSubtitle: "Sada cotton kurta se lekar heavy zardozi frock aur velvet kameez ke 30 designs",
    countLabel: "30 Designs",
    items: KAMEEZ_ITEMS,
  },
  {
    key: "gala",
    label: "Gala",
    romanSubtitle: "Har qism ke embroidered aur piping wale gale ke khoobsurat designs",
    countLabel: "6 Designs",
    items: GALA_ITEMS,
  },
  {
    key: "maxi",
    label: "Maxi",
    romanSubtitle: "Bridal anarkali peshwas aur party wear lambi maxi ki mahirana cutting aur fitting",
    countLabel: "10 Designs",
    items: MAXI_ITEMS,
  },
  {
    key: "shalwar",
    label: "Shalwar",
    romanSubtitle: "Patiala dhoti tulip trouser aur cutwork palazzo ke 10 stylish designs",
    countLabel: "10 Designs",
    items: SHALWAR_ITEMS,
  },
  {
    key: "dupatta",
    label: "Dupatta",
    romanSubtitle: "Scallop organza banarasi phulkari aur gota kinari dupatta finishing",
    countLabel: "10 Designs",
    items: DUPATTA_ITEMS,
  },
];

export const GARMENT_CATEGORIES = FULL_CATALOG_CATEGORIES;
export const ALL_CATALOG_ITEMS: CatalogItem[] = [
  ...SAREE_ITEMS,
  ...KAMEEZ_ITEMS,
  ...GALA_ITEMS,
  ...MAXI_ITEMS,
  ...SHALWAR_ITEMS,
  ...DUPATTA_ITEMS,
];
