import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "GAIN FOX | Trading Academy", description: "Formação técnica em análise de mercado, estrutura e gestão de risco." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body>{children}</body></html>; }
