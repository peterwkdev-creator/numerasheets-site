// Avisa o IndexNow (Bing, Yandex, Seznam, Naver...) das URLs que o deploy mudou.
//
// Por que existe (21/12/2026): o Bing Webmaster esta verificado desde 13/09, mas
// o Bing so descobria pagina nova ou alterada rastreando o sitemap no ritmo
// dele. O IndexNow e o aviso direto: um POST com as URLs, e o Bing repassa aos
// outros motores do protocolo (https://www.indexnow.org/documentation).
//
// A CHAVE nao e segredo: o protocolo exige que ela esteja publica, num arquivo
// `<chave>.txt` na raiz do site (`public/` -> `out/`), e e por ele que o motor
// confere que quem avisa e dono do dominio. Este script acha a chave pelo nome
// do arquivo em `out/` e falha se nao houver exatamente um.
//
// QUAIS URLs: so as alteradas, como pede o protocolo (reenviar tudo a cada push
// ensina o motor a ignorar o aviso). Os arquivos alterados no push chegam como
// argumentos (`git diff --name-only`), e o mapeamento e conservador:
//   - `app/<rota>/page.tsx` (ou outro arquivo dentro da pasta da rota) -> a rota;
//   - rota com segmento dinamico (`app/templates/[slug]/...`) -> todas as URLs
//     do sitemap debaixo do prefixo;
//   - `.github/`, `scripts/`, README e afins -> nada (nao muda pagina);
//   - qualquer outra coisa (`lib/`, `components/`, `public/`, layout, CSS,
//     dependencia) -> TODAS as URLs do sitemap, porque e codigo partilhado.
// Sem lista de arquivos (workflow_dispatch, primeiro push) -> todas.
// O resultado e sempre cortado pelo `out/sitemap.xml`: o que nao esta no
// sitemap (o `/go`, que e redirecionamento) nunca e enviado.
//
// Uso: node scripts/indexnow.mjs [--dry-run] [--all] [arquivo ...]

import { readFileSync, readdirSync } from "node:fs";

const OUT = "out";
const ENDPOINT = "https://api.indexnow.org/indexnow";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const forceAll = args.includes("--all");
const changed = args.filter((a) => !a.startsWith("--"));

const keyFiles = readdirSync(OUT).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (keyFiles.length !== 1) {
  console.error(`IndexNow: esperava 1 arquivo de chave em ${OUT}/, achei ${keyFiles.length}`);
  process.exit(1);
}
const key = keyFiles[0].slice(0, -4);
if (readFileSync(`${OUT}/${keyFiles[0]}`, "utf8").trim() !== key) {
  console.error("IndexNow: o conteudo do arquivo da chave difere do nome");
  process.exit(1);
}

const sitemap = readFileSync(`${OUT}/sitemap.xml`, "utf8");
const all = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (all.length === 0) {
  console.error("IndexNow: sitemap sem <loc>");
  process.exit(1);
}
const origin = new URL(all[0]).origin;
const host = new URL(all[0]).host;
const norm = (u) => u.replace(/\/$/, "");

const NOTHING = /^(\.github\/|scripts\/|README|SECURITY|\.gitignore|\.gitattributes|eslint\.config)/;

function urlsFor(file) {
  if (NOTHING.test(file)) return [];
  const m = file.match(/^app\/(.+)\/[^/]+$/);
  if (!m) return all; // lib/, components/, public/, app/layout.tsx, app/page.tsx...
  const dir = m[1];
  const dyn = dir.indexOf("[");
  if (dyn !== -1) {
    const prefix = `${origin}/${dir.slice(0, dyn).replace(/\/$/, "")}/`;
    return all.filter((u) => u.startsWith(prefix));
  }
  return all.filter((u) => norm(u) === `${origin}/${dir}`);
}

let urls;
if (forceAll || changed.length === 0) {
  urls = all;
} else {
  const set = new Set();
  for (const f of changed) for (const u of urlsFor(f)) set.add(u);
  // app/page.tsx (a home) cai em "tudo" acima; o mesmo vale para app/layout.tsx.
  urls = all.filter((u) => set.has(u));
}

console.log(`IndexNow: ${urls.length} de ${all.length} URLs do sitemap`);
for (const u of urls) console.log(`  ${u}`);
if (urls.length === 0) process.exit(0);

const body = {
  host,
  key,
  keyLocation: `${origin}/${key}.txt`,
  urlList: urls,
};

if (dryRun) {
  console.log("IndexNow: --dry-run, nada enviado");
  console.log(JSON.stringify({ ...body, urlList: `[${urls.length}]` }));
  process.exit(0);
}

const res = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});
console.log(`IndexNow: HTTP ${res.status} ${res.statusText}`);
// 200 = aceito; 202 = aceito, chave ainda em verificacao (primeiro envio).
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
