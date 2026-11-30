import { JetBrains_Mono, Noto_Sans_Myanmar } from "next/font/google";

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const notoSansMyanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-myanmar",
  display: "swap",
});

export const fontVariables = `${jetbrainsMono.variable} ${notoSansMyanmar.variable}`;
