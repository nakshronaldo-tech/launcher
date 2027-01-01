import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Auric — Credit Card Reward Optimizer",
  description:
    "Live credit card reward optimization, cap-overflow modeling, automated bank terms sync, 3D tactile wallet inspection, and AI statement OCR.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-obsidian font-sans text-zinc-100 antialiased selection:bg-amber-200/20 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
