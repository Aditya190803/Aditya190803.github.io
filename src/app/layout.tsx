import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { Backdrop } from "@/components/Backdrop";
import { Header, Reveal } from "@/components/Chrome";
import { ScrollFx } from "@/components/ScrollFx";
import { Footer } from "@/components/Site";
import { JsonLd } from "@/components/JsonLd";
import { profile } from "@/lib/data";
import { pageMeta, personLd, websiteLd } from "@/lib/seo";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  weight: ["400", "500"],
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  ...pageMeta({
    title: "Aditya Mer, freelance full-stack and AI developer in Mumbai",
    description:
      "Portfolio of Aditya Mer, a freelance full-stack and AI developer in Mumbai. Maker of Flier, used in production at Tata Memorial Hospital, plus client websites, online stores and internal tools.",
    path: "/",
  }),
  metadataBase: new URL(profile.url),
  title: {
    default: "Aditya Mer, freelance full-stack and AI developer in Mumbai",
    template: "%s | Aditya Mer",
  },
  authors: [{ name: profile.name, url: profile.url }],
  creator: profile.name,
};

export const viewport: Viewport = { themeColor: "#FAFAF9" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${newsreader.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Hide reveal-animated content only once we know JS is running. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body>
        <JsonLd graph={[personLd, websiteLd]} />
        <a className="skip" href="#top">
          Skip to content
        </a>
        <Backdrop />
        <ScrollFx />
        <div className="frame-lines" aria-hidden="true" />
        <Header />
        <main id="top">
          <div className="frame">
            {children}
            <Footer />
          </div>
        </main>
        <Reveal />
      </body>
    </html>
  );
}
