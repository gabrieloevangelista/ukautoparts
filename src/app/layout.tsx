import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Condensed, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { CarDialog } from "@/components/car-picker";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { TabBar } from "@/components/tab-bar";
import { SHOP, SHOP_LABEL } from "@/data/shop";
import "./globals.css";

const body = Sofia_Sans({ subsets: ["latin"], variable: "--font-body" });
const display = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-display" });

const plate = Sofia_Sans_Condensed({ subsets: ["latin"], weight: "700", variable: "--font-plate" });

export const metadata: Metadata = {
  // Only BMW for now. With the other makes back on, the full wording was:
  // title "for BMW, Audi, Mercedes-Benz, MINI and Porsche" and description "Find parts for BMW, Audi, Mercedes-Benz, MINI, Porsche, Land Rover, Aston Martin and Rolls-Royce by model, engine or symptom."
  title: { default: `${SHOP_LABEL} for BMW`, template: `%s | ${SHOP_LABEL}` },
  description: "Find BMW parts by model, engine or symptom.",
  // Stays out of search engines until the shop has a name.
  robots: SHOP.name ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#00331f", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${body.variable} ${display.variable} ${plate.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <TabBar />
        <CarDialog />
      </body>
    </html>
  );
}
