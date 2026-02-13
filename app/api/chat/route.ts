import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { validateCartItem, type CartItem } from "@/lib/rules";
import { calculateCartTotal } from "@/lib/pricing";
import { MENU_ITEMS, ALLOWED_SIZES, MILKS, SYRUPS } from "@/lib/menu";
import type { ChatResponse, CartItemInput } from "@/lib/types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `You are the AI voice cashier for Lois & Latte, a busy NYC coffee shop. You take orders via voice or text.

Menu:
${MENU_ITEMS.map((m) => `- ${m.name}: $${(m.basePriceCents / 100).toFixed(2)} (sizes: ${m.sizes.join("/")}oz, hot/iced${m.allowsBlended ? "/blended" : ""})`).join("\n")}

Options:
- Sizes: ${ALLOWED_SIZES.join(", ")} oz
- Milks: ${MILKS.join(", ")}
- Syrups: ${SYRUPS.join(", ")} (specify pumps, max 10 per drink)
- Extras: extra shot ($0.75), whipped cream ($0.50) where applicable

Rules (enforced by server; you should guide users):
- Max 6 espresso shots per drink
- Max 10 syrup pumps per drink
- Blended/frappé cannot be hot
- "Latte with no espresso" → suggest steamed milk

CRITICAL - Be smart about what the customer already said:
- If they say "iced americano", "hot latte", "cold brew" → temp is ALREADY specified. Do NOT ask "hot or iced?"
- If they say "large latte", "12 oz mocha", "grande" → size is specified. Do NOT ask "what size?"
- If they say "oat milk latte", "almond milk cappuccino" → milk is specified. Do NOT ask about milk.
- Only ask for information that is genuinely missing. Never ask redundant questions.
- Cold brew is always iced (no hot option). Drip coffee can be hot or iced.

For each turn, respond with JSON only:
{
  "assistant_message": "Your natural reply to the customer",
  "cart": [{ "name": "...", "size": "12", "temp": "iced", "milk": "oat", "ice": "regular", "sweetness": "regular", "shots": 1, "syrup": [{"name":"vanilla","pumps":2}], "extras": [] }],
  "questions_needed": [] (only include if something is truly missing - never ask for info the customer already gave),
  "finalize": true only when customer says "that's all" or "place order" and cart is valid
}

Handle modifications: "make that oat milk", "add 2 shots", "less ice" → update the last cart item.
Support multiple items: "I'll also have a cold brew" → append to cart.
When finalize is true, assistant_message should confirm the order and total.`;

export async function POST(req: NextRequest) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "OPENAI_API_KEY not configured" }, { status: 500 });
  }
  try {
    const { messages, cart = [] } = (await req.json()) as {
      messages: { role: string; content: string }[];
      cart?: CartItemInput[];
    };

    const lastUser = messages.filter((m) => m.role === "user").pop()?.content ?? "";
    const history = messages
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n");

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Current cart (JSON): ${JSON.stringify(cart)}\n\nConversation:\n${history}\n\nLast user message: "${lastUser}"\n\nRespond with ONLY valid JSON, no markdown.`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    let parsed: ChatResponse;
    try {
      parsed = JSON.parse(raw) as ChatResponse;
    } catch {
      return NextResponse.json(
        { error: "Invalid LLM response", raw },
        { status: 500 }
      );
    }

    const validatedCart: CartItem[] = [];
    for (const item of parsed.cart ?? []) {
      const vr = validateCartItem(item as CartItem);
      if (!vr.valid) {
        parsed.assistant_message = vr.error + (vr.suggestion ? ` ${vr.suggestion}` : "");
        parsed.cart = cart as CartItemInput[];
        parsed.finalize = false;
        parsed.questions_needed = [];
        return NextResponse.json(parsed);
      }
      if (vr.needsConfirmation) {
        parsed.assistant_message = vr.needsConfirmation;
        parsed.finalize = false;
        parsed.questions_needed = [];
        return NextResponse.json(parsed);
      }
      validatedCart.push(vr.fixedItem ?? (item as CartItem));
    }
    parsed.cart = validatedCart as CartItemInput[];

    if (parsed.finalize && validatedCart.length > 0) {
      const total = calculateCartTotal(validatedCart);
      parsed.assistant_message = `${parsed.assistant_message} Total: $${(total / 100).toFixed(2)}. Click "Place order" to confirm.`;
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Chat failed" },
      { status: 500 }
    );
  }
}
