import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  SHOP_GO_SLUG,
  SHOP_NAME,
  SHOP_URL,
  listingUrl,
  products,
} from "@/lib/products";

/**
 * A ponte entre o botao de compra e a loja.
 *
 * O Cloudflare Web Analytics conta pagina vista, nao evento: ate 15/10/2026 o
 * clique que saia do site para a Etsy nao deixava rastro, e a Etsy junta o que
 * chega dele com o acesso direto (`Etsy/TRAFEGO-DE-FORA-2026-10-15.md`). Cada
 * botao de compra aponta para `/go/<slug>`, que e uma pagina propria: o painel
 * conta a visita e a pagina segue para a loja. Fica fora do indice e do
 * sitemap; o JSON-LD do produto segue com o `listingUrl` direto.
 */

// Segundos ate seguir: o tempo de o beacon do Cloudflare mandar a visita. A
// prova so vem depois do deploy (um clique nosso, a contagem no dia seguinte).
const ESPERA = 1;

type Params = { params: Promise<{ slug: string }> };

// UTM so aqui, na saida do site (21/12/2026): o JSON-LD e o sitemap seguem com
// a URL limpa da listagem. `utm_content` e o slug, para separar produto de loja;
// o script da pagina acrescenta `--<pagina de origem>` (abaixo).
const comUtm = (url: string, slug: string) =>
  `${url}${url.includes("?") ? "&" : "?"}utm_source=numerasheets.com&utm_medium=referral&utm_campaign=site&utm_content=${slug}`;

const destino = (slug: string) => {
  if (slug === SHOP_GO_SLUG)
    return { url: comUtm(SHOP_URL, slug), nome: "The NumeraSheets shop" };
  const p = products.find((x) => x.slug === slug);
  return p ? { url: comUtm(listingUrl(p), slug), nome: p.name } : undefined;
};

export function generateStaticParams() {
  return [{ slug: SHOP_GO_SLUG }, ...products.map((p) => ({ slug: p.slug }))];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  if (!destino(slug)) return {};
  return {
    title: `Opening ${SHOP_NAME}…`,
    robots: { index: false, follow: false },
    // O layout poe a home como canonica em toda pagina; aqui nao ha o que
    // indexar, e uma canonica apontando para a home so confundiria.
    alternates: { canonical: null },
  };
}

export default async function Go({ params }: Params) {
  const { slug } = await params;
  const d = destino(slug);
  if (!d) notFound();

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-6">
      {/* A pagina de origem na UTM (21/12/2026, pacote do B-Max): sem ela o
          "1 clique de saida por pagina" nao se atribui. O export e estatico e
          os botoes da loja estao no cabecalho e no rodape de toda pagina, entao
          a origem vem do `document.referrer` (mesmo host; a politica
          strict-origin-when-cross-origin manda o caminho inteiro) e vira
          `utm_content=<slug>--<caminho-com-hifens>`, "home" na raiz. Sem JS, o
          refresh do <noscript> segue com o slug so, como antes. */}
      <noscript>
        <meta httpEquiv="refresh" content={`${ESPERA};url=${d.url}`} />
      </noscript>
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){var u=${JSON.stringify(d.url)};try{var r=document.referrer?new URL(document.referrer):null;if(r&&r.host===location.host){var f=r.pathname.split("/").filter(Boolean).join("-").replace(/[^a-zA-Z0-9-]/g,"").toLowerCase()||"home";u=u.replace(/(utm_content=[^&]*)/,"$1--"+f);var a=document.getElementById("go-now");if(a)a.href=u;}}catch(e){}setTimeout(function(){location.replace(u)},${ESPERA * 1000});})();`,
        }}
      />
      {/* Tres linhas, nao uma frase: em 390 px a frase quebrava deixando
          "Etsy…" sozinho, e o "Go now" tinha 20 px de altura para o dedo. */}
      <div className="text-center">
        <p className="text-[19px] font-medium text-ink">Opening {SHOP_NAME}…</p>
        <p className="mt-1.5 text-[15px] leading-relaxed text-slate">{d.nome}</p>
        <a
          id="go-now"
          className="mt-4 inline-flex min-h-11 items-center px-3 text-[15px] font-medium text-ink underline"
          href={d.url}
        >
          Go now
        </a>
      </div>
    </main>
  );
}
