import type { Metadata, Viewport } from "next";
import { BRAND } from "@/config/brand";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#B5121B",
};

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} | ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "KHODIYAR integrated business platform for computer hardware e-commerce, sales & repair services, and investment management.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://ogimmbahpxebbcgnvpid.supabase.co" />
        <link rel="dns-prefetch" href="https://ogimmbahpxebbcgnvpid.supabase.co" />
      </head>
      <body className="min-h-screen bg-brand-white text-brand-charcoal antialiased">
        {children}
      </body>
    </html>
  );
}
