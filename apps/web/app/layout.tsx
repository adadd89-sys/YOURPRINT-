import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { TabBar } from "./components/TabBar";

export const metadata: Metadata = {
  title: "YOURPRINT — DTF-печать",
  description: "Оформление заказов на DTF-печать",
  icons: { icon: "/yourprint-logo.svg", apple: "/yourprint-logo.svg" }
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#080808" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body className="studio-v2">
        <Script src="https://telegram.org/js/telegram-web-app.js?62" strategy="beforeInteractive" />
        {children}
        <TabBar />
      </body>
    </html>
  );
}