import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { validateCartItem, type CartItem } from "@/lib/rules";
import { calculateItemPrice, calculateCartTotal } from "@/lib/pricing";
import { formatReceiptText } from "@/lib/receipt";

export async function POST(req: NextRequest) {
  try {
    const { cart } = (await req.json()) as { cart: CartItem[] };

    if (!cart?.length) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    for (const item of cart) {
      const vr = validateCartItem(item);
      if (!vr.valid || vr.needsConfirmation) {
        return NextResponse.json(
          { error: vr.error ?? vr.needsConfirmation ?? "Invalid order" },
          { status: 400 }
        );
      }
    }

    const totalCents = calculateCartTotal(cart);
    const receiptText = formatReceiptText(cart);

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        status: "queued",
        channel: "chat",
        total_cents: totalCents,
        receipt_text: receiptText,
      })
      .select("id")
      .single();

    if (orderError || !order) {
      console.error("Order insert error:", orderError);
      return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
    }

    const items = cart.map((item) => ({
      order_id: order.id,
      name: item.name,
      size: item.size ?? null,
      temp: item.temp ?? null,
      milk: item.milk ?? null,
      ice: item.ice ?? null,
      sweetness: item.sweetness ?? null,
      shots: item.shots ?? null,
      syrup: Array.isArray(item.syrup)
        ? item.syrup.reduce((o, s) => ({ ...o, [s.name]: s.pumps }), {} as Record<string, number>)
        : item.syrup ?? null,
      extras: item.extras ?? null,
      price_cents: calculateItemPrice(item),
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(items);

    if (itemsError) {
      console.error("Order items insert error:", itemsError);
      await supabase.from("orders").delete().eq("id", order.id);
      return NextResponse.json({ error: "Failed to create order items" }, { status: 500 });
    }

    return NextResponse.json({
      orderId: order.id,
      totalCents,
      receiptText,
    });
  } catch (err) {
    console.error("Order API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Order failed" },
      { status: 500 }
    );
  }
}
