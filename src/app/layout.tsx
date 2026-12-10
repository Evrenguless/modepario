import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/site";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "MODEPARIO — Günlük Konfor", template: "%s | MODEPARIO" },
  description: "Günlük konfora eşlik eden seçili destek, korse ve termal parçalar.",
  openGraph: { type: "website", locale: "tr_TR", siteName: "MODEPARIO", title: "MODEPARIO — Günlük Konfor", description: "Günlük konfora eşlik eden seçili parçalar." },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="tr"><body><SiteHeader /><main>{children}</main><SiteFooter /></body></html>;
}
