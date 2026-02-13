"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { isStaffAuthenticated } from "@/lib/staff-auth";
import { Coffee, BarChart3 } from "lucide-react";

export default function StaffPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isStaffAuthenticated()) {
      router.replace("/staff/login");
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="border-b border-[var(--border)] px-4 py-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <h1 className="text-xl font-bold text-[var(--primary)]">Staff</h1>
          <Link href="/">
            <Button variant="ghost" size="sm">← Menu</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl p-4">
        <h2 className="mb-6 text-lg font-semibold text-[var(--foreground)]">Choose a view</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link href="/barista">
            <Card className="cursor-pointer transition-colors hover:bg-[var(--muted)]">
              <CardHeader className="flex flex-row items-center gap-3">
                <Coffee className="h-10 w-10 text-[var(--primary)]" />
                <div>
                  <h3 className="font-semibold">Barista</h3>
                  <p className="text-sm text-[var(--muted-foreground)]">View and manage order queue</p>
                </div>
              </CardHeader>
            </Card>
          </Link>
          <Link href="/owner">
            <Card className="cursor-pointer transition-colors hover:bg-[var(--muted)]">
              <CardHeader className="flex flex-row items-center gap-3">
                <BarChart3 className="h-10 w-10 text-[var(--primary)]" />
                <div>
                  <h3 className="font-semibold">Owner</h3>
                  <p className="text-sm text-[var(--muted-foreground)]">Daily dashboard & analytics</p>
                </div>
              </CardHeader>
            </Card>
          </Link>
        </div>
      </main>
    </div>
  );
}
