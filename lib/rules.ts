/**
 * Deterministic guardrails - enforced in code, NOT in the model
 */

import { ALLOWED_SIZES, MENU_ITEMS, getMenuItemByName, type SyrupPump, type Size } from "./menu";

export const MAX_ESPRESSO_SHOTS = 6;
export const MAX_SYRUP_PUMPS = 10;

export interface CartItem {
  name: string;
  size?: string;
  temp?: string;
  milk?: string;
  ice?: string;
  sweetness?: string;
  shots?: number;
  syrup?: SyrupPump[] | Record<string, number>;
  extras?: string[];
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  suggestion?: string;
  needsConfirmation?: string;
  fixedItem?: CartItem;
}

export function validateCartItem(item: CartItem): ValidationResult {
  const menuItem = getMenuItemByName(item.name);
  if (!menuItem) {
    return {
      valid: false,
      error: `We don't have "${item.name}" on our menu.`,
      suggestion: `Try: ${MENU_ITEMS.slice(0, 5).map((m) => m.name).join(", ")}...`,
    };
  }

  if (item.size) {
    const sizeNum = item.size.replace(/[^0-9]/g, "");
    if (!ALLOWED_SIZES.includes(sizeNum as Size)) {
      return {
        valid: false,
        error: `We only offer ${ALLOWED_SIZES.join(", ")} oz sizes.`,
        suggestion: `Would you like a ${ALLOWED_SIZES[1]} oz instead?`,
      };
    }
    if (!menuItem.sizes.includes(sizeNum as Size)) {
      return {
        valid: false,
        error: `${menuItem.name} is only available in ${menuItem.sizes.join(", ")} oz.`,
      };
    }
  }

  const temp = (item.temp || "hot").toLowerCase();
  const isBlended = temp.includes("blend") || temp.includes("frapp") || temp.includes("frozen");
  if (isBlended && temp.includes("hot")) {
    return {
      valid: false,
      error: "Blended and frappé drinks are only available iced.",
      suggestion: "Would you like that iced instead?",
    };
  }
  if (isBlended && !menuItem.allowsBlended) {
    return {
      valid: false,
      error: `${menuItem.name} cannot be blended.`,
      suggestion: "Would you like it hot or iced?",
    };
  }

  if (
    (menuItem.name.toLowerCase().includes("latte") || menuItem.name.toLowerCase().includes("cappuccino")) &&
    menuItem.defaultShots > 0
  ) {
    const hasNoEspresso = item.shots === 0 || item.extras?.some((e) => e.toLowerCase().includes("no espresso"));
    if (hasNoEspresso) {
      return {
        valid: true,
        needsConfirmation: "A latte with no espresso is just steamed milk. Would you like to switch to steamed milk instead?",
      };
    }
  }

  const shots = item.shots ?? menuItem.defaultShots;
  if (shots > MAX_ESPRESSO_SHOTS) {
    return {
      valid: false,
      error: `We can only add up to ${MAX_ESPRESSO_SHOTS} espresso shots.`,
      suggestion: `I'll make it with ${MAX_ESPRESSO_SHOTS} shots.`,
      fixedItem: { ...item, shots: MAX_ESPRESSO_SHOTS },
    };
  }

  if (item.syrup) {
    const pumps = Array.isArray(item.syrup)
      ? item.syrup.reduce((s, p) => s + (p.pumps || 0), 0)
      : Object.values(item.syrup).reduce((s, p) => s + (p || 0), 0);
    if (pumps > MAX_SYRUP_PUMPS) {
      return {
        valid: false,
        error: `We cap syrup at ${MAX_SYRUP_PUMPS} pumps per drink.`,
        suggestion: `I'll set it to ${MAX_SYRUP_PUMPS} pumps.`,
      };
    }
  }

  return { valid: true };
}
