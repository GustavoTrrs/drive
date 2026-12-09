import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

/**
 * Gera dist/sitemap.xml depois do build.
 *
 * SITE_URL        -> domínio público do site
 * SITEMAP_API_URL -> API usada para listar os posts do blog
 *
 * Se a API estiver indisponível, o sitemap é gerado apenas com as
 * páginas fixas e o build não quebra.
 */

const SITE_URL = (process.env.SITE_URL ?? "https://d3tec.com.br").replace(
  /\/+$/,
  ""
);
const API_URL = (
  process.env.SITEMAP_API_URL ?? `${SITE_URL}/api/v1`
).replace(/\/+$/, "");
const OUTPUT = resolve(process.cwd(), "dist/sitemap.xml");

const STATIC_PAGES = [
  { path: "/", priority: "1.0" },
  { path: "/servicos", priority: "0.9" },
  { path: "/cases", priority: "0.8" },
  { path: "/blog", priority: "0.8" },
  { path: "/sobre-nos", priority: "0.8" },
  { path: "/equipe", priority: "0.6" },
  { path: "/contato", priority: "0.6" },
  { path: "/politica-de-privacidade", priority: "0.3" },
];

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toDate(value) {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString().slice(0, 10);
}

async function fetchPublishedPosts() {
  const posts = [];
  let page = 0;
  let totalPages = 1;

  while (page < totalPages && page < 50) {
    const response = await fetch(`${API_URL}/posts?page=${page}&size=100`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} em ${API_URL}/posts`);
    }

    const data = await response.json();
    posts.push(...(data.content ?? []));
    totalPages = Number(data.totalPages ?? 1);
    page += 1;
  }

  return posts;
}

async function fetchPublishedCases() {
  const cases = [];
  let page = 0;
  let totalPages = 1;

  while (page < totalPages && page < 50) {
    const response = await fetch(`${API_URL}/cases?page=${page}&size=100`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} em ${API_URL}/cases`);
    }

    const data = await response.json();
    cases.push(...(data.content ?? []));
    totalPages = Number(data.totalPages ?? 1);
    page += 1;
  }

  return cases;
}

function urlEntry({ loc, lastmod, priority }) {
  const parts = [
    "  <url>",
    `    <loc>${escapeXml(loc)}</loc>`,
    lastmod ? `    <lastmod>${escapeXml(lastmod)}</lastmod>` : null,
    priority ? `    <priority>${escapeXml(priority)}</priority>` : null,
    "  </url>",
  ].filter(Boolean);

  return parts.join("\n");
}

async function main() {
  let posts = [];
  let cases = [];

  try {
    posts = await fetchPublishedPosts();
    console.log(`[sitemap] ${posts.length} post(s) publicados encontrados.`);
  } catch (error) {
    console.warn(
      `[sitemap] Aviso: não foi possível listar os posts (${error.message}). Gerando apenas as páginas fixas.`
    );
  }

  try {
    cases = await fetchPublishedCases();
    console.log(`[sitemap] ${cases.length} case(s) publicados encontrados.`);
  } catch (error) {
    console.warn(
      `[sitemap] Aviso: não foi possível listar os cases (${error.message}).`
    );
  }

  const entries = STATIC_PAGES.map((page) =>
    urlEntry({ loc: `${SITE_URL}${page.path}`, priority: page.priority })
  );

  const seen = new Set(STATIC_PAGES.map((page) => page.path));

  for (const post of posts) {
    if (!post?.slug) continue;
    const path = `/blog/${post.slug}`;
    if (seen.has(path)) continue;
    seen.add(path);

    entries.push(
      urlEntry({
        loc: `${SITE_URL}${path}`,
        lastmod: toDate(post.updatedAt ?? post.dataPublicacao ?? post.createdAt),
      })
    );
  }

  for (const item of cases) {
    if (!item?.slug) continue;
    const path = `/cases/${item.slug}`;
    if (seen.has(path)) continue;
    seen.add(path);

    entries.push(
      urlEntry({
        loc: `${SITE_URL}${path}`,
        lastmod: toDate(item.updatedAt ?? item.createdAt),
      })
    );
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");

  mkdirSync(dirname(OUTPUT), { recursive: true });
  writeFileSync(OUTPUT, xml, "utf8");

  console.log(`[sitemap] ${entries.length} URL(s) gravadas em ${OUTPUT}`);
}

main().catch((error) => {
  console.error("[sitemap] Falha ao gerar o sitemap:", error);
  process.exitCode = 0;
});
