"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { isStaffAuthenticated } from "@/lib/staff-auth";
import type { DbOrder, DbOrderItem } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, TrendingUp, Clock } from "lucide-react";
import Link from "next/link";

interface OrderWithItems extends DbOrder {
  items?: DbOrderItem[];
}

export default function OwnerPage() {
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
    async function fetch() {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString();

      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .gte("created_at", todayStr)
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Fetch error:", error);
        return;
      }

      const withItems = await Promise.all(
        (data ?? []).map(async (o) => {
          const { data: items } = await supabase
            .from("order_items")
            .select("*")
            .eq("order_id", o.id);
          return { ...o, items: items ?? [] };
        })
      );
      setOrders(withItems);
    }

    fetch().finally(() => setLoading(false));
  }, [authChecked]);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  const totalRevenue = orders.reduce((s, o) => s + (o.total_cents ?? 0), 0);
  const orderCount = orders.length;

  const itemCounts: Record<string, number> = {};
  orders.forEach((o) => {
    (o.items ?? []).forEach((i) => {
      itemCounts[i.name] = (itemCounts[i.name] ?? 0) + 1;
    });
  });
  const topItems = Object.entries(itemCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const hourCounts: Record<number, number> = {};
  for (let h = 0; h < 24; h++) hourCounts[h] = 0;
  orders.forEach((o) => {
    const h = new Date(o.created_at).getHours();
    hourCounts[h]++;
  });
  const peakHour = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];

  const milkCounts: Record<string, number> = {};
  orders.forEach((o) => {
    (o.items ?? []).forEach((i) => {
      const m = i.milk || "none";
      milkCounts[m] = (milkCounts[m] ?? 0) + 1;
    });
  });

  const completedOrders = orders.filter((o) => o.status === "completed" && o.started_at && o.completed_at);
  const avgCompletionMs =
    completedOrders.length > 0
      ? completedOrders.reduce((s, o) => {
          const start = new Date(o.started_at!).getTime();
          const end = new Date(o.completed_at!).getTime();
          return s + (end - start);
        }, 0) / completedOrders.length
      : 0;
  const avgCompletionMin = Math.round(avgCompletionMs / 60000);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading dashboard…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="border-b border-[var(--border)] px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <h1 className="text-xl font-bold text-[var(--primary)]">Owner Dashboard</h1>
          <div className="flex gap-2">
            <Link href="/staff">
              <Button variant="ghost" size="sm">
                ← Staff
              </Button>
            </Link>
            <Link href="/barista">
              <Button variant="outline" size="sm">
                Barista
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-sm font-medium text-muted-foreground">Revenue</span>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${(totalRevenue / 100).toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Today</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-sm font-medium text-muted-foreground">Orders</span>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orderCount}</div>
              <p className="text-xs text-muted-foreground">Today</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-sm font-medium text-muted-foreground">Peak hour</span>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {peakHour ? `${peakHour[0]}:00` : "—"}
              </div>
              <p className="text-xs text-muted-foreground">
                {peakHour ? `${peakHour[1]} orders` : "No data"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-sm font-medium text-muted-foreground">Avg. completion</span>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgCompletionMin} min</div>
              <p className="text-xs text-muted-foreground">Completed orders</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top items</CardTitle>
            </CardHeader>
            <CardContent>
              {topItems.length === 0 ? (
                <p className="text-sm text-muted-foreground">No orders today</p>
              ) : (
                <ul className="space-y-2">
                  {topItems.map(([name, count]) => (
                    <li key={name} className="flex justify-between text-sm">
                      <span>{name}</span>
                      <span className="font-medium">{count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Milk preference</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.keys(milkCounts).length === 0 ? (
                <p className="text-sm text-muted-foreground">No data</p>
              ) : (
                <ul className="space-y-2">
                  {Object.entries(milkCounts)
                    .sort((a, b) => b[1] - a[1])
                    .map(([milk, count]) => (
                      <li key={milk} className="flex justify-between text-sm">
                        <span>{milk === "none" ? "No milk" : milk}</span>
                        <span className="font-medium">{count}</span>
                      </li>
                    ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Peak hour histogram</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-24 items-end gap-1">
              {Object.entries(hourCounts)
                .sort((a, b) => Number(a[0]) - Number(b[0]))
                .map(([h, count]) => {
                  const max = Math.max(...Object.values(hourCounts), 1);
                  const pct = (count / max) * 100;
                  return (
                    <div
                      key={h}
                      className="flex flex-1 flex-col items-center gap-1"
                    >
                      <div
                        className="w-full min-w-2 rounded-t bg-[var(--primary)]/60 transition-all"
                        style={{ height: `${pct}%` }}
                      />
                      <span className="text-[10px] text-muted-foreground">
                        {Number(h)}
                      </span>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
