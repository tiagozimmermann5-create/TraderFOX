import type { Metadata } from "next";
import "./globals.css";
import "./gfoxtrader.css";
import "./motion.css";
export const metadata: Metadata = { title: "Gfoxtrader Academy | Mercado internacional e Forex", description: "Formação técnica em análise de mercado, estrutura e gestão de risco." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body>{children}</body></html>; }


