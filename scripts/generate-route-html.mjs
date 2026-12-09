import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Gera um index.html por rota com metadados corretos, para que o Google
 * (e as previas sociais) nao recebam sempre o HTML da home.
 *
 * Roda depois do build. Se a API estiver indisponivel, gera apenas as
 * rotas fixas e o build continua.
 */

const SITE_URL = (process.env.SITE_URL ?? "https://d3tec.com.br").replace(/\/+$/, "");
const API_URL = (process.env.SITEMAP_API_URL ?? `${SITE_URL}/api/v1`).replace(/\/+$/, "");
const DIST = resolve(process.cwd(), "dist");
const TEMPLATE = readFileSync(resolve(DIST, "index.html"), "utf8");

const SITE_NAME = "D3TEC";
const SITE_TAGLINE = "Desenvolvimento de sistemas";
const DEFAULT_DESCRIPTION =
  "A D3TEC é a empresa júnior de Ciência da Computação da UERN. Desenvolvemos sistemas, sites e automações sob medida para empresas.";
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

function pageTitle(section) {
  return section
    ? `${section} | ${SITE_NAME} | ${SITE_TAGLINE}`
    : `${SITE_NAME} | ${SITE_TAGLINE}`;
}

function articleTitle(rawTitle) {
  const clean = String(rawTitle ?? "").trim().replace(/\s+/g, " ");
  const max = 55;
  const short = clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
  return pageTitle(short);
}

function stripHtml(html, max = 160) {
  if (!html) return DEFAULT_DESCRIPTION;
  const text = String(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return DEFAULT_DESCRIPTION;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function setTitle(html, title) {
  return html.replace(
    /<title>[^<]*<\/title>/i,
    `<title>${escapeHtml(title)}</title>`
  );
}

function setMeta(html, attr, key, content) {
  const re = new RegExp(
    `<meta[^>]*\\b${attr}="${escapeRegExp(key)}"[^>]*>`,
    "i"
  );
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function setCanonical(html, url) {
  const re = /<link[^>]*rel="canonical"[^>]*>/i;
  const tag = `<link rel="canonical" href="${escapeHtml(url)}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function buildHtml({ path, title, description, type = "website", image = DEFAULT_IMAGE }) {
  const canonical = `${SITE_URL}${path === "/" ? "/" : path}`;
  let html = TEMPLATE;

  html = setTitle(html, title);
  html = setMeta(html, "name", "description", description);
  html = setMeta(html, "property", "og:type", type);
  html = setMeta(html, "property", "og:title", title);
  html = setMeta(html, "property", "og:description", description);
  html = setMeta(html, "property", "og:url", canonical);
  html = setMeta(html, "property", "og:image", image);
  html = setMeta(html, "property", "og:image:alt", title);
  html = setMeta(html, "name", "twitter:title", title);
  html = setMeta(html, "name", "twitter:description", description);
  html = setMeta(html, "name", "twitter:image", image);
  html = setCanonical(html, canonical);

  return html;
}

function writeRoute(path, html) {
  const clean = path.replace(/^\/+|\/+$/g, "");
  const dir = clean ? resolve(DIST, clean) : DIST;
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, "index.html"), html, "utf8");
}

function imageUrl(path) {
  if (!path) return DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("/files/")) return `${SITE_URL}/api/v1${path}`;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

const STATIC_ROUTES = [
  {
    path: "/",
    title: pageTitle(),
    description: DEFAULT_DESCRIPTION,
  },
  {
    path: "/sobre-nos",
    title: pageTitle("Sobre nós"),
    description:
      "Conheça a história, a missão, os valores e a equipe da D3TEC, empresa júnior de Ciência da Computação da UERN.",
  },
  {
    path: "/servicos",
    title: pageTitle("Serviços"),
    description:
      "Sites, sistemas, automações e aplicações sob medida para o seu negócio, do planejamento à entrega.",
  },
  {
    path: "/cases",
    title: pageTitle("Cases de sucesso"),
    description:
      "Projetos e resultados entregues pela D3TEC para clientes de diferentes áreas.",
  },
  {
    path: "/blog",
    title: pageTitle("Blog"),
    description:
      "Artigos sobre tecnologia, desenvolvimento de software, design e gestão de projetos.",
  },
  {
    path: "/equipe",
    title: pageTitle("Equipe"),
    description:
      "Conheça a equipe da D3TEC, empresa júnior de Ciência da Computação da UERN.",
  },
  {
    path: "/contato",
    title: pageTitle("Contato"),
    description:
      "Fale com a D3TEC para tirar dúvidas ou solicitar um orçamento sem compromisso.",
  },
  {
    path: "/politica-de-privacidade",
    title: pageTitle("Política de privacidade"),
    description:
      "Saiba como a D3TEC coleta, usa e protege os seus dados pessoais.",
  },
];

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

async function main() {
  for (const route of STATIC_ROUTES) {
    writeRoute(route.path, buildHtml(route));
  }
  console.log(`[html] ${STATIC_ROUTES.length} rota(s) fixa(s) geradas.`);

  let posts = [];
  let cases = [];
  try {
    posts = await fetchPublishedPosts();
  } catch (error) {
    console.warn(
      `[html] Aviso: não foi possível listar os posts (${error.message}).`
    );
  }

  try {
    cases = await fetchPublishedCases();
  } catch (error) {
    console.warn(
      `[html] Aviso: não foi possível listar os cases (${error.message}).`
    );
  }

  let generated = 0;
  for (const post of posts) {
    if (!post?.slug) continue;

    const path = `/blog/${post.slug}`;
    writeRoute(
      path,
      buildHtml({
        path,
        title: articleTitle(post.titulo),
        description: stripHtml(post.descricao),
        type: "article",
        image: imageUrl(post.imagemCapa),
      })
    );
    generated += 1;
  }

  for (const item of cases) {
    if (!item?.slug) continue;

    const path = `/cases/${item.slug}`;
    writeRoute(
      path,
      buildHtml({
        path,
        title: articleTitle(item.nomeProjeto),
        description: stripHtml(item.descricao),
        type: "article",
        image: imageUrl(item.imagemCapa),
      })
    );
    generated += 1;
  }

  console.log(`[html] ${generated} conteúdo(s) dinâmico(s) gerados.`);
}

main().catch((error) => {
  console.error("[html] Falha ao gerar as rotas:", error);
  process.exitCode = 1;
});
