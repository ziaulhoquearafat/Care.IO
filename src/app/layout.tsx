import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import { siteUrl } from "@/server/email";
import "./globals.css";

const display = Funnel_Display({ subsets: ["latin"], variable: "--font-funnel-display" });
const sans = Funnel_Sans({ subsets: ["latin"], variable: "--font-funnel-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  openGraph: { siteName: "Care.IO", type: "website", locale: "en_GB", images: "/photos/desk.webp" },
  title: { default: "Care.IO", template: "%s | Care.IO" },
  description: "Book a visit with a doctor at Care.IO.",
};

export const viewport: Viewport = { viewportFit: "cover" };

// Runs before the first paint, so someone who picked dark never sees a white flash. ThemeToggle saves the choice.
const theme = `try{if(localStorage.getItem("careio-theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
