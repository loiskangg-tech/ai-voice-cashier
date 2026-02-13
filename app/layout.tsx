import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lois & Latte — NYC",
  description: "Order your coffee with voice or text",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--background)] text-[var(--foreground)] antialiased">
        {children}
      </body>
    </html>
  );
}
