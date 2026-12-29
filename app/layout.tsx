import type { Metadata } from "next";
import { Archivo, Space_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { BASE } from "@/lib/data";

const archivo = Archivo({ subsets: ["latin"], weight: ["400", "500", "700", "800", "900"], variable: "--font-archivo" });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "V — 3D Shoe Store",
  description: "A real 3D shoe store. Drag the shoe, switch the colour, pick your size. Drift, Halo, Strata and more — fluted foam, open knit, honest specs.",
  metadataBase: new URL("https://jackmia220022-ux.github.io"),
  openGraph: {
    title: "V — 3D Shoe Store",
    description: "This is not a video. It's a real 3D shoe store — drag the shoe.",
    images: [`${BASE}/img/drift-night-pair.jpg`],
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "V — 3D Shoe Store", images: [`${BASE}/img/drift-night-pair.jpg`] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${mono.variable}`}>
      <body style={{ fontFamily: "var(--font-archivo), system-ui, sans-serif" }}>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
