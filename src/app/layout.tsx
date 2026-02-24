import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { GlobalSearch } from "@/components/global-search";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Signal-X (Solo)",
  description: "AI 驱动的极客资讯聚合器，专为独立开发者打造。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body
        className={cn(
          "min-h-full bg-background font-sans text-foreground selection:bg-zinc-200 selection:text-zinc-900",
          inter.variable,
          mono.variable
        )}
      >
        <div className="relative flex min-h-screen flex-col">
          {/* 顶部磨砂导航条占位，增加通透感 */}
          <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 max-w-screen-xl items-center px-8">
              <div className="mr-4 hidden md:flex">
                <a className="mr-6 flex items-center space-x-2" href="/">
                  <span className="hidden font-mono font-bold sm:inline-block">
                    Signal-X
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 font-mono">
                    SOLO
                  </span>
                </a>
              </div>
            </div>
          </header>
          <main className="flex-1">{children}</main>
        </div>
        <GlobalSearch />
        <Toaster />
      </body>
    </html>
  );
}
