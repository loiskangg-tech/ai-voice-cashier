/**
 * NYC Coffee Shop Menu - AI Voice Cashier
 */

export const ALLOWED_SIZES = ["8", "12", "16", "20"] as const;
export type Size = (typeof ALLOWED_SIZES)[number];

export const SIZES_OZ = { "8": 8, "12": 12, "16": 16, "20": 20 } as const;

export const MILKS = ["whole", "skim", "oat", "almond"] as const;
export type Milk = (typeof MILKS)[number];

export const SYRUPS = ["vanilla", "caramel", "hazelnut", "mocha"] as const;
export type Syrup = (typeof SYRUPS)[number];

export const TEMPS = ["hot", "iced"] as const;
export type Temp = (typeof TEMPS)[number];

export const ICE_LEVELS = ["none", "light", "regular", "extra"] as const;
export type IceLevel = (typeof ICE_LEVELS)[number];

export const SWEETNESS_LEVELS = ["none", "light", "regular", "extra"] as const;
export type SweetnessLevel = (typeof SWEETNESS_LEVELS)[number];

export interface SyrupPump {
  name: Syrup;
  pumps: number;
}

export interface MenuItem {
  id: string;
  name: string;
  basePriceCents: number;
  category: "espresso" | "brewed" | "tea" | "specialty";
  allowsHot: boolean;
  allowsIced: boolean;
  allowsBlended: boolean;
  defaultShots: number;
  hasMilk: boolean;
  hasWhippedCream: boolean;
  sizes: Size[];
}

export const MENU_ITEMS: MenuItem[] = [
  { id: "espresso", name: "Espresso", basePriceCents: 350, category: "espresso", allowsHot: true, allowsIced: true, allowsBlended: false, defaultShots: 1, hasMilk: false, hasWhippedCream: false, sizes: ["8"] },
  { id: "americano", name: "Americano", basePriceCents: 425, category: "espresso", allowsHot: true, allowsIced: true, allowsBlended: false, defaultShots: 2, hasMilk: false, hasWhippedCream: false, sizes: ["12", "16", "20"] },
  { id: "latte", name: "Latte", basePriceCents: 575, category: "espresso", allowsHot: true, allowsIced: true, allowsBlended: true, defaultShots: 1, hasMilk: true, hasWhippedCream: false, sizes: ["8", "12", "16", "20"] },
  { id: "cappuccino", name: "Cappuccino", basePriceCents: 575, category: "espresso", allowsHot: true, allowsIced: true, allowsBlended: false, defaultShots: 1, hasMilk: true, hasWhippedCream: false, sizes: ["8", "12", "16"] },
  { id: "mocha", name: "Mocha", basePriceCents: 650, category: "espresso", allowsHot: true, allowsIced: true, allowsBlended: true, defaultShots: 1, hasMilk: true, hasWhippedCream: true, sizes: ["8", "12", "16", "20"] },
  { id: "flat_white", name: "Flat White", basePriceCents: 625, category: "espresso", allowsHot: true, allowsIced: true, allowsBlended: false, defaultShots: 2, hasMilk: true, hasWhippedCream: false, sizes: ["8", "12", "16"] },
  { id: "drip", name: "Drip Coffee", basePriceCents: 350, category: "brewed", allowsHot: true, allowsIced: true, allowsBlended: false, defaultShots: 0, hasMilk: false, hasWhippedCream: false, sizes: ["12", "16", "20"] },
  { id: "cold_brew", name: "Cold Brew", basePriceCents: 525, category: "brewed", allowsHot: false, allowsIced: true, allowsBlended: false, defaultShots: 0, hasMilk: false, hasWhippedCream: false, sizes: ["12", "16", "20"] },
  { id: "tea", name: "Tea", basePriceCents: 400, category: "tea", allowsHot: true, allowsIced: true, allowsBlended: false, defaultShots: 0, hasMilk: false, hasWhippedCream: false, sizes: ["12", "16", "20"] },
  { id: "chai_latte", name: "Chai Latte", basePriceCents: 575, category: "tea", allowsHot: true, allowsIced: true, allowsBlended: false, defaultShots: 0, hasMilk: true, hasWhippedCream: false, sizes: ["8", "12", "16", "20"] },
  { id: "matcha_latte", name: "Matcha Latte", basePriceCents: 675, category: "tea", allowsHot: true, allowsIced: true, allowsBlended: true, defaultShots: 0, hasMilk: true, hasWhippedCream: false, sizes: ["8", "12", "16", "20"] },
];

export const EXTRAS = {
  extra_shot: 75,
  whipped_cream: 50,
} as const;

export const SYRUP_PRICE_PER_PUMP_CENTS = 25;

export function getMenuItem(id: string): MenuItem | undefined {
  return MENU_ITEMS.find((m) => m.id === id || m.name.toLowerCase().replace(/\s/g, "_") === id);
}

export function getMenuItemByName(name: string): MenuItem | undefined {
  const normalized = name.toLowerCase().trim().replace(/\s+/g, "_");
  return MENU_ITEMS.find((m) => m.id === normalized || m.name.toLowerCase() === name.toLowerCase());
}
