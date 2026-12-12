import type { Metadata } from "next";
import { Playfair_Display, Dancing_Script, Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const dancing = Dancing_Script({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600"],
  variable: "--font-script",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wedding.finez.org";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Cúc & Việt | Wedding",
  description:
    "Join us to celebrate the wedding of Cúc & Việt on Sunday, December 27, 2026 at Claris Wedding Palace, Ho Chi Minh City.",
  openGraph: {
    title: "You're invited — Cúc & Việt",
    description:
      "We're getting married! Join us on Sunday, December 27, 2026 at Claris Wedding Palace, Ho Chi Minh City.",
    url: "/",
    siteName: "Cúc & Việt Wedding",
    images: [
      {
        url: "/images/gallery-4.jpeg",
        width: 1067,
        height: 1600,
        alt: "Cúc & Việt",
      },
    ],
    locale: "vi_VN",
    alternateLocale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "You're invited — Cúc & Việt",
    description:
      "We're getting married! Join us on Sunday, December 27, 2026 at Claris Wedding Palace, Ho Chi Minh City.",
    images: ["/images/gallery-4.jpeg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`h-full ${playfair.variable} ${dancing.variable} ${beVietnam.variable}`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
