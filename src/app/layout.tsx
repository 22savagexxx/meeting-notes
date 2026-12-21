import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Golos_Text, JetBrains_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const golos = Golos_Text({
  variable: "--font-golos",
  subsets: ["latin", "cyrillic"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin", "cyrillic"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "Итог — резюме встречи и список задач",
  description:
    "Вставьте расшифровку встречи и получите краткое резюме и список задач с ответственными и сроками.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ru"
      className={`${golos.variable} ${sourceSerif.variable} ${jetbrains.variable} antialiased`}
    >
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
