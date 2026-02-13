import { getMenuItemByName, EXTRAS, SYRUP_PRICE_PER_PUMP_CENTS } from "./menu";
import type { CartItem } from "./rules";

const SIZE_UPCHARGE_CENTS: Record<string, number> = {
  "8": 0,
  "12": 0,
  "16": 50,
  "20": 100,
};

export function calculateItemPrice(item: CartItem): number {
  const menuItem = getMenuItemByName(item.name);
  if (!menuItem) return 0;

  let cents = menuItem.basePriceCents;

  const size = item.size?.replace(/[^0-9]/g, "") || "12";
  cents += SIZE_UPCHARGE_CENTS[size] ?? 0;

  const defaultShots = menuItem.defaultShots;
  const requestedShots = item.shots ?? defaultShots;
  const extraShots = Math.max(0, requestedShots - defaultShots);
  cents += extraShots * EXTRAS.extra_shot;

  if (item.syrup) {
    const pumps = Array.isArray(item.syrup)
      ? item.syrup.reduce((s, p) => s + (p.pumps || 0), 0)
      : Object.values(item.syrup).reduce((s, p) => s + (p || 0), 0);
    cents += pumps * SYRUP_PRICE_PER_PUMP_CENTS;
  }

  if (item.extras?.includes("whipped cream") && !menuItem.hasWhippedCream) {
    cents += EXTRAS.whipped_cream;
  }
  if (item.extras?.includes("extra shot")) {
    cents += EXTRAS.extra_shot;
  }

  return cents;
}

export function calculateCartTotal(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + calculateItemPrice(item), 0);
}
