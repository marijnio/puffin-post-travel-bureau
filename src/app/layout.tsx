import type { Metadata } from "next";
import { Fredoka, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Puffin Post Travel Bureau — Family Vacation Planner",
  description:
    "A warm, tactile retro family travel bureau powered by Pip the Puffin and the Gemini Interactions API.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fredoka.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bureau-paper font-sans antialiased text-ink selection:bg-mustard/50 selection:text-ink">
        {children}
      </body>
    </html>
  );
}
