import type { Metadata } from "next";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { SITE_URL } from "@/lib/products";

/**
 * A moldura das tres paginas minimas (About, Contact, Privacy), criadas em
 * 21/12/2026 depois do levantamento que achou o site sem nenhuma delas. Texto
 * curto e so o que se pode provar: nada de promessa que a loja nao cumpre.
 */
export const INSTAGRAM_URL = "https://www.instagram.com/numerasheets/";

export const infoMetadata = (path: string, title: string, description: string): Metadata => ({
  title,
  description,
  alternates: { canonical: `${SITE_URL}${path}` },
  openGraph: {
    title: `${title} — NumeraSheets`,
    description,
    url: `${SITE_URL}${path}`,
    siteName: "NumeraSheets",
    type: "website",
  },
});

export default function InfoPage({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <>
      <Header />
      <main id="main" className="mx-auto max-w-6xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <p className="text-[12px] uppercase tracking-[0.09em] text-slate">{kicker}</p>
        <h1 className="t-display mt-3 max-w-3xl text-balance">{title}</h1>
        <div className="mt-8 max-w-2xl space-y-5 text-[16px] leading-relaxed text-ink-soft [&_a]:text-ink [&_a]:underline [&_h2]:mt-10 [&_h2]:text-[19px] [&_h2]:font-medium [&_h2]:text-ink">
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}
