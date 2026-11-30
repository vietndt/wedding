import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cúc & Việt | Wedding",
  description: "Join us for a beautiful celebration on June 12, 2027.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
