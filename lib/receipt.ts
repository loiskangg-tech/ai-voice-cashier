import type { CartItem } from "./rules";
import { calculateItemPrice, calculateCartTotal } from "./pricing";

export function formatReceiptText(cart: CartItem[], orderId?: string): string {
  const lines: string[] = ["=== COFFEE SHOP RECEIPT ===", ""];

  cart.forEach((item, i) => {
    const price = calculateItemPrice(item);
    const parts: string[] = [`${i + 1}. ${item.name}`];
    if (item.size) parts.push(`${item.size}oz`);
    if (item.temp) parts.push(item.temp);
    if (item.milk) parts.push(item.milk + " milk");
    if (item.ice) parts.push(item.ice + " ice");
    if (item.sweetness) parts.push(item.sweetness + " sweet");
    if (item.shots != null) parts.push(`${item.shots} shot(s)`);
    if (item.syrup && Array.isArray(item.syrup)) {
      item.syrup.forEach((s) => parts.push(`${s.pumps} ${s.name}`));
    } else if (item.syrup && typeof item.syrup === "object") {
      Object.entries(item.syrup).forEach(([name, pumps]) => parts.push(`${pumps} ${name}`));
    }
    if (item.extras?.length) parts.push(...item.extras);
    lines.push(`${parts.join(", ")} — $${(price / 100).toFixed(2)}`);
  });

  lines.push("");
  const total = calculateCartTotal(cart);
  lines.push(`TOTAL: $${(total / 100).toFixed(2)}`);
  if (orderId) lines.push(`Order #${orderId.slice(0, 8)}`);
  lines.push("Thank you!");
  return lines.join("\n");
}
