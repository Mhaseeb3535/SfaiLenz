// The six classes the trained models predict (same order as labels.json).
export const CLASS_ORDER = ["e_waste", "general_waste", "glass", "metal", "paper_cardboard", "plastic"];

export const CLASSES = {
  plastic: {
    label: "Plastic",
    ur: "پلاسٹک",
    icon: "cup-soda",
    examples: "Bottles, shopping bags, containers, wrappers",
    recyclable: "Recyclable",
    hazardous: false,
    tone: {
      chip: "bg-sky-50 text-sky-700 ring-1 ring-sky-600/15",
      icon: "bg-sky-100 text-sky-700",
      bar: "bg-sky-500",
    },
    steps: [
      "Empty the item and give it a quick rinse.",
      "Remove the cap if it is a different kind of plastic.",
      "Squash bottles to save space.",
      "Keep plastic separate and give it to a kabari or recycling collector.",
    ],
    note: "Plastic bags full of food waste cannot be recycled — empty them first.",
  },
  paper_cardboard: {
    label: "Paper & Cardboard",
    ur: "کاغذ اور گتّا",
    icon: "package",
    examples: "Newspapers, notebooks, boxes, cartons",
    recyclable: "Recyclable",
    hazardous: false,
    tone: {
      chip: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/15",
      icon: "bg-amber-100 text-amber-700",
      bar: "bg-amber-500",
    },
    steps: [
      "Keep paper and cardboard dry and clean.",
      "Flatten boxes to save space.",
      "Remove tape, plastic windows and food leftovers.",
      "Sell newspapers, books and boxes to a kabari.",
    ],
    note: "Oily or wet paper (used tissues, greasy food boxes) goes in general waste.",
  },
  glass: {
    label: "Glass",
    ur: "شیشہ",
    icon: "wine",
    examples: "Bottles, jars, glass containers",
    recyclable: "Recyclable",
    hazardous: false,
    tone: {
      chip: "bg-teal-50 text-teal-700 ring-1 ring-teal-600/15",
      icon: "bg-teal-100 text-teal-700",
      bar: "bg-teal-500",
    },
    steps: [
      "Empty and rinse the bottle or jar.",
      "Remove metal or plastic lids and recycle them separately.",
      "Wrap broken glass in thick paper and label it before throwing it away.",
      "Give clean bottles to a bottle collector or kabari.",
    ],
    note: "Never put broken glass loose in a bag — it can injure waste workers.",
  },
  metal: {
    label: "Metal",
    ur: "دھات",
    icon: "cylinder",
    examples: "Drink cans, tins, foil, metal lids",
    recyclable: "Recyclable",
    hazardous: false,
    tone: {
      chip: "bg-slate-100 text-slate-700 ring-1 ring-slate-500/15",
      icon: "bg-slate-200 text-slate-700",
      bar: "bg-slate-500",
    },
    steps: [
      "Empty and rinse cans and tins.",
      "Crush drink cans to save space.",
      "Keep metal separate — kabaris buy aluminium and steel.",
      "Watch out for sharp edges on opened tins.",
    ],
    note: "Aerosol cans should be completely empty before disposal.",
  },
  e_waste: {
    label: "E-waste",
    ur: "الیکٹرانک کچرا",
    icon: "smartphone",
    examples: "Batteries, chargers, phones, cables, bulbs",
    recyclable: "Special handling",
    hazardous: true,
    tone: {
      chip: "bg-red-50 text-red-700 ring-1 ring-red-600/15",
      icon: "bg-red-100 text-red-700",
      bar: "bg-red-500",
    },
    steps: [
      "Never throw it in household waste and never burn it.",
      "Keep batteries separate; tape the ends of lithium batteries.",
      "Delete personal data from phones and laptops.",
      "Give it to an e-waste collector, repair shop or brand take-back point.",
    ],
    note: "Swollen or leaking batteries can catch fire — keep them away from heat and children.",
  },
  general_waste: {
    label: "General waste",
    ur: "عام کچرا",
    icon: "trash-2",
    examples: "Food scraps, cloth, wood, mixed or dirty items",
    recyclable: "Mostly not recyclable",
    hazardous: false,
    tone: {
      chip: "bg-stone-100 text-stone-700 ring-1 ring-stone-500/15",
      icon: "bg-stone-200 text-stone-700",
      bar: "bg-stone-500",
    },
    steps: [
      "Separate food scraps — they can be composted at home.",
      "Give usable clothes away, or reuse old cloth for cleaning.",
      "Reuse clean wood or give it to someone who can use it.",
      "Put the rest in a closed bag for municipal collection.",
    ],
    note: "Keeping wet and dry waste apart makes everything else easier to recycle.",
  },
};

export const classInfo = (key) => CLASSES[key] ?? null;
export const classLabel = (key) => CLASSES[key]?.label ?? key;
