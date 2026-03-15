import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const mono = JetBrains_Mono({ subsets: ["latin", "cyrillic"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "MC - Midnight Commander fork",
  description: "Midnight Commander fork by Ilia Maslakov - builds for Linux",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${mono.variable} font-[family-name:var(--font-mono)] antialiased`}>
        {children}
      </body>
    </html>
  );
}
