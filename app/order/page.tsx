"use client";

import { Suspense, useState, useRef, useCallback, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Mic, Volume2, VolumeX, Send } from "lucide-react";
import Link from "next/link";
import type { CartItemInput } from "@/lib/types";
import { formatReceiptText } from "@/lib/receipt";
import { calculateCartTotal } from "@/lib/pricing";
import type { CartItem } from "@/lib/rules";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SpeechRecognitionAPI =
  typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

function OrderPageContent() {
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! What can I get you today? Tap the mic to speak or type your order." },
  ]);
  const [input, setInput] = useState("");
  const [cart, setCart] = useState<CartItemInput[]>([]);
  const [isVoiceMode, setIsVoiceMode] = useState(false);

  // Default to voice mode when speech recognition is supported (avoids hydration mismatch)
  useEffect(() => {
    if (SpeechRecognitionAPI) setIsVoiceMode(true);
  }, []);

  const [speakReplies, setSpeakReplies] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const [receipt, setReceipt] = useState<{ orderId: string; text: string; totalCents: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<InstanceType<typeof SpeechRecognition> | null>(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  const speak = useCallback((text: string) => {
    if (!speakReplies || typeof window === "undefined") return;
    window.speechSynthesis?.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95;
    window.speechSynthesis?.speak(u);
  }, [speakReplies]);

  const sendMessage = useCallback(
    async (userContent: string) => {
      if (!userContent.trim() || isLoading) return;

      const userMsg: Message = { role: "user", content: userContent.trim() };
      setMessages((m) => [...m, userMsg]);
      setInput("");
      setIsLoading(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
            cart,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Chat failed");

        setCart(data.cart ?? []);
        const assistantMsg: Message = { role: "assistant", content: data.assistant_message };
        setMessages((m) => [...m, assistantMsg]);
        if (speakReplies && data.assistant_message) speak(data.assistant_message);
      } catch (e) {
        setMessages((m) => [
          ...m,
          { role: "assistant", content: `Sorry, something went wrong: ${(e as Error).message}` },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, cart, isLoading, speakReplies, speak]
  );

  const placeOrder = useCallback(async () => {
    if (!cart.length || isPlacing) return;

    setIsPlacing(true);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart: cart as CartItem[] }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Order failed");

      const text = formatReceiptText(cart as CartItem[], data.orderId);
      setReceipt({ orderId: data.orderId, text, totalCents: data.totalCents });
      setMessages((m) => [
        ...m,
        { role: "assistant", content: `Order placed! Total: $${(data.totalCents / 100).toFixed(2)}. Check your receipt below.` },
      ]);
      setCart([]);
      if (speakReplies) speak(`Your order has been placed. Total: $${(data.totalCents / 100).toFixed(2)}.`);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: `Order failed: ${(e as Error).message}` }]);
    } finally {
      setIsPlacing(false);
    }
  }, [cart, isPlacing, speakReplies, speak]);

  const userStoppedRef = useRef(false);
  const isVoiceModeRef = useRef(isVoiceMode);
  const isLoadingRef = useRef(isLoading);
  useEffect(() => { isVoiceModeRef.current = isVoiceMode; }, [isVoiceMode]);
  useEffect(() => { isLoadingRef.current = isLoading; }, [isLoading]);

  const startListening = useCallback(() => {
    if (!SpeechRecognitionAPI || !isVoiceModeRef.current) return;
    if (recognitionRef.current) return; // Already running

    const rec = new SpeechRecognitionAPI();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onresult = (e: SpeechRecognitionEvent) => {
      const t = e.results[e.results.length - 1][0].transcript;
      if (t) sendMessage(t);
    };
    rec.onend = () => {
      recognitionRef.current = null;
      setIsListening(false);
      if (!userStoppedRef.current && isVoiceModeRef.current) {
        setTimeout(() => {
          if (!isLoadingRef.current) startListening();
        }, 1000); // Wait for AI response before next listen
      }
    };
    rec.onerror = () => {
      recognitionRef.current = null;
      setIsListening(false);
      if (!userStoppedRef.current && isVoiceModeRef.current) {
        setTimeout(() => startListening(), 1500);
      }
    };

    recognitionRef.current = rec;
    rec.start();
    setIsListening(true);
  }, [sendMessage]);

  const stopListening = useCallback(() => {
    userStoppedRef.current = true;
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsListening(false);
  }, []);

  const toggleListening = useCallback(() => {
    if (!SpeechRecognitionAPI) {
      setMessages((m) => [...m, { role: "assistant", content: "Speech recognition is not supported in your browser." }]);
      return;
    }

    if (isListening) {
      stopListening();
      return;
    }

    userStoppedRef.current = false;
    startListening();
  }, [isListening, startListening, stopListening]);

  // Auto-start listening when voice mode is on; stop when switching to text
  useEffect(() => {
    if (isVoiceMode && SpeechRecognitionAPI) {
      userStoppedRef.current = false;
      const t = setTimeout(() => startListening(), 500);
      return () => {
        clearTimeout(t);
        stopListening();
      };
    } else {
      userStoppedRef.current = true;
      stopListening();
    }
  }, [isVoiceMode, startListening, stopListening]);

  useEffect(() => scrollToBottom(), [messages]);

  // Auto-send item from menu tap (e.g. /order?item=Latte)
  const itemParam = searchParams.get("item");
  const hasSentInitial = useRef(false);
  useEffect(() => {
    if (itemParam && !hasSentInitial.current) {
      hasSentInitial.current = true;
      sendMessage(`I'd like a ${itemParam}`);
    }
  }, [itemParam, sendMessage]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[var(--border)] px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm">← Menu</Button>
            </Link>
            <h1 className="text-xl font-bold text-[var(--primary)]">Lois & Latte</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={speakReplies ? "default" : "outline"}
              size="sm"
              onClick={() => setSpeakReplies((s) => !s)}
              title={speakReplies ? "Mute replies" : "Unmute replies"}
            >
              {speakReplies ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </Button>
            <Button
              variant={isVoiceMode ? "default" : "outline"}
              size="sm"
              onClick={() => setIsVoiceMode((v) => !v)}
            >
              {isVoiceMode ? "Voice" : "Text"}
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-2xl space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2 ${
                  m.role === "user"
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                    : "bg-[var(--muted)]"
                }`}
              >
                <p className="whitespace-pre-wrap text-sm">{m.content}</p>
              </div>
            </div>
          ))}

          {receipt && (
            <Card className="border-[var(--primary)]/50">
              <CardHeader className="py-2">
                <h3 className="text-sm font-semibold text-[var(--primary)]">Receipt</h3>
              </CardHeader>
              <CardContent className="py-2">
                <pre className="whitespace-pre-wrap font-mono text-xs text-[var(--foreground)]">
                  {receipt.text}
                </pre>
              </CardContent>
            </Card>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className="border-t border-[var(--border)] p-4">
        <div className="mx-auto flex max-w-2xl flex-col gap-2">
          {cart.length > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span>
                Cart: {cart.length} item(s) — ${(calculateCartTotal(cart as CartItem[]) / 100).toFixed(2)}
              </span>
              <Button size="sm" onClick={placeOrder} disabled={isPlacing}>
                {isPlacing ? "Placing…" : "Place order"}
              </Button>
            </div>
          )}
          <div className="flex gap-2">
            {isVoiceMode && SpeechRecognitionAPI && (
              <Button
                variant="outline"
                size="icon"
                onClick={toggleListening}
                disabled={isLoading}
                className={isListening ? "bg-red-500 border-red-500 text-white hover:bg-red-600 hover:text-white" : ""}
              >
                <Mic className="h-5 w-5" />
              </Button>
            )}
            <Input
              placeholder={isVoiceMode ? "Or type here..." : "What would you like?"}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
              disabled={isLoading}
            />
            <Button size="icon" onClick={() => sendMessage(input)} disabled={isLoading}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    }>
      <OrderPageContent />
    </Suspense>
  );
}
