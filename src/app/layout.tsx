import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { ParticleBackground } from "@/components/ui/ParticleBackground";
import { ToastContainer } from "@/components/ui/Toast";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FLUTTER ARENA — Learn. Code. Compete.",
  description:
    "Gamified Dart & Flutter learning platform with structured skill trees, interactive coding challenges, boss battles, and live leaderboards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#080B16] text-[#F8FAFC] flex flex-col">
        <ParticleBackground />
        <div className="relative z-10 flex min-h-screen flex-col">
          {children}
        </div>
        <ToastContainer />
      </body>
    </html>
  );
}
