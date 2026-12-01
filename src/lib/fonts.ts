import { JetBrains_Mono, Noto_Sans_Myanmar } from "next/font/google";

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const notoSansMyanmar = Noto_Sans_Myanmar({
  // latin too: English terms inside Burmese sentences (cache, request) render
  // in Noto instead of the metric-adjusted Arial fallback, which is sized
  // for Myanmar glyphs and makes Latin text ~23% too large.
  subsets: ["myanmar", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-myanmar",
  display: "swap",
});

export const fontVariables = `${jetbrainsMono.variable} ${notoSansMyanmar.variable}`;
