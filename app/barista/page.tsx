"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { isStaffAuthenticated } from "@/lib/staff-auth";
import type { DbOrder, DbOrderItem, OrderStatus } from "@/lib/supabase";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

interface OrderWithItems extends DbOrder {
  items?: DbOrderItem[];
}

export default function BaristaPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    if (!isStaffAuthenticated()) {
      router.replace("/staff/login");
      return;
    }
    setAuthChecked(true);
  }, [router]);

  useEffect(() => {
    if (!authChecked) return;
    async function fetchOrders() {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Fetch orders error:", error);
        return;
      }

      const ordersWithItems = await Promise.all(
        (data ?? []).map(async (o) => {
          const { data: items } = await supabase
            .from("order_items")
            .select("*")
            .eq("order_id", o.id);
          return { ...o, items: items ?? [] };
        })
      );
      setOrders(ordersWithItems);
    }

    fetchOrders().finally(() => setLoading(false));

    const channel = supabase
      .channel("orders-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => {
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [authChecked]);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    const updates: Partial<DbOrder> = { status };
    if (status === "in_progress") {
      updates.started_at = new Date().toISOString();
    } else if (status === "completed") {
      updates.completed_at = new Date().toISOString();
    }

    await supabase.from("orders").update(updates).eq("id", orderId);
  };

  const statusVariant: Record<OrderStatus, "queued" | "in_progress" | "completed"> = {
    queued: "queued",
    in_progress: "in_progress",
    completed: "completed",
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading tickets…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="border-b border-[var(--border)] px-4 py-3">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <h1 className="text-xl font-bold text-[var(--primary)]">Barista Queue</h1>
          <Link href="/staff">
            <Button variant="ghost" size="sm">
              ← Staff
            </Button>
          </Link>
          <Link href="/owner">
            <Button variant="outline" size="sm">
              Owner Dashboard
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4">
        <div className="space-y-4">
          {orders.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No orders yet. New orders will appear here in real time.
              </CardContent>
            </Card>
          ) : (
            orders.map((order) => (
              <Card key={order.id} className="overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-muted-foreground">
                      #{order.id.slice(0, 8)}
                    </span>
                    <Badge variant={statusVariant[order.status as OrderStatus]}>
                      {order.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <span className="text-sm font-semibold text-[var(--primary)]">
                    ${((order.total_cents ?? 0) / 100).toFixed(2)}
                  </span>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    {(order.items ?? []).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between text-sm"
                      >
                        <span>
                          {item.name}
                          {item.size && ` ${item.size}oz`}
                          {item.temp && ` ${item.temp}`}
                          {item.milk && ` ${item.milk}`}
                          {item.shots != null && item.shots > 0 && ` +${item.shots} shot`}
                        </span>
                        <span className="text-muted-foreground">
                          ${((item.price_cents ?? 0) / 100).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.status === "queued" && (
                    <Button
                      size="sm"
                      onClick={() => updateStatus(order.id, "in_progress")}
                    >
                      Start <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  )}
                  {order.status === "in_progress" && (
                    <Button
                      size="sm"
                      onClick={() => updateStatus(order.id, "completed")}
                    >
                      Mark complete
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
