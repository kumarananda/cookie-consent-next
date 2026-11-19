import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { ConsentProvider } from "@/components/ConsentProvider";
import { CONSENT_CONFIG, NONE, parseConsent, toGcm } from "@/config/consent";
import "./globals.css";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jb" });

export const metadata: Metadata = { title: "Cookie consent demo" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Read the saved choice on the server: no banner flash, and tags start with the right state.
  const initial = parseConsent((await cookies()).get(CONSENT_CONFIG.cookieName)?.value);
  const bootstrap = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('consent','default',${JSON.stringify(toGcm(initial?.c ?? NONE))});`;
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: bootstrap }} /></head>
      <body className="min-h-dvh antialiased"><ConsentProvider initial={initial}>{children}</ConsentProvider></body>
    </html>
  );
}
