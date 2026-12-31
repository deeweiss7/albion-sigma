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
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Albion Sigma — Player Tracker & Killboard",
  description:
    "Rastreador de jogadores, killboard, análise de builds e histórico de guildas para Albion Online (Americas, Europe e Asia) inspirado no clássico Sigma / AlbionDB.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`dark ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-slate-950 font-sans text-slate-100">
        <div className="pointer-events-none fixed inset-0 -z-10 bg-sigma-radial" />
        <div className="pointer-events-none fixed inset-0 -z-10 bg-sigma-grid bg-[size:40px_40px] opacity-40" />
        {children}
      </body>
    </html>
  );
}
