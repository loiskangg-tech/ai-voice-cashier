import Link from "next/link";
import Image from "next/image";
import { MENU_ITEMS, MILKS, SYRUPS, EXTRAS } from "@/lib/menu";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";

// Latte art coffee cup icon
const COFFEE_IMAGE = "/latte-art.png";

const CATEGORY_LABELS: Record<string, string> = {
  espresso: "Espresso",
  brewed: "Brewed",
  tea: "Tea",
  specialty: "Specialty",
};

export default function HomePage() {
  const categories = [...new Set(MENU_ITEMS.map((m) => m.category))];

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="border-b border-[var(--border)] px-4 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
            src={COFFEE_IMAGE}
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 rounded-lg object-cover"
          />
            <h1 className="text-2xl font-bold text-[var(--primary)]">Lois & Latte</h1>
          </div>
          <Link href="/order">
            <Button size="sm" className="px-6">Order Now</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="space-y-8">
          {categories.map((cat) => (
            <section key={cat}>
              <h3 className="mb-4 text-lg font-semibold text-[var(--primary)]">
                {CATEGORY_LABELS[cat] ?? cat}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {MENU_ITEMS.filter((m) => m.category === cat).map((item) => (
                  <Link key={item.id} href={`/order?item=${encodeURIComponent(item.name)}`}>
                    <Card className="overflow-hidden transition-colors hover:bg-[var(--muted)] active:bg-[var(--muted)] cursor-pointer">
                      <CardHeader className="py-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium">{item.name}</h4>
                            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                              {item.sizes.join(", ")} oz
                              {item.allowsHot && item.allowsIced && " • Hot or iced"}
                              {item.allowsBlended && " • Blended"}
                            </p>
                          </div>
                          <span className="font-semibold text-[var(--primary)]">
                            ${(item.basePriceCents / 100).toFixed(2)}
                          </span>
                        </div>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-8 space-y-4">
          <h3 className="text-lg font-semibold text-[var(--primary)]">Customizations</h3>
          <div className="grid gap-2 text-sm text-[var(--muted-foreground)] sm:grid-cols-2">
            <p><span className="font-medium text-[var(--foreground)]">Milks:</span> {MILKS.join(", ")}</p>
            <p><span className="font-medium text-[var(--foreground)]">Syrups:</span> {SYRUPS.join(", ")} (+${0.25}/pump)</p>
            <p><span className="font-medium text-[var(--foreground)]">Extra shot:</span> ${(EXTRAS.extra_shot / 100).toFixed(2)}</p>
            <p><span className="font-medium text-[var(--foreground)]">Whipped cream:</span> ${(EXTRAS.whipped_cream / 100).toFixed(2)}</p>
          </div>
        </div>

        <section className="mt-12 border-t border-[var(--border)] pt-8">
          <Link href="/staff/login" className="block">
            <Button
              variant="outline"
              size="lg"
              className="w-full py-6 text-base font-semibold"
            >
              Staff
            </Button>
          </Link>
        </section>
      </main>
    </div>
  );
}
