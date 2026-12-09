// servidor falso (cases, blog e painel admin) para rodar o front sem o backend
import { createServer } from "node:http";

const PORT = 8080;
const BASE = `http://localhost:${PORT}`;

// Login falso do admin
const ADMIN = {
  email: "admin@admin.com",
  password: "admin",
  name: "Administrador",
};

/* -------------------------------- TAGS -------------------------------- */

const tags = [
  { id: 1, nome: "Sistema Web" },
  { id: 2, nome: "Saúde" },
  { id: 3, nome: "Automação" },
  { id: 4, nome: "Mobile" },
  { id: 10, nome: "React" },
  { id: 11, nome: "UX" },
  { id: 12, nome: "Carreira" },
  { id: 13, nome: "Agile" },
  { id: 14, nome: "Backend" },
];
let nextTagId = 100;
const tagById = (id) => tags.find((t) => t.id === id);
const resolveTags = (ids = []) => ids.map(tagById).filter(Boolean);

/* ------------------------------- CASES -------------------------------- */

let nextCaseId = 4;
const cases = [
  {
    id: 1,
    nomeProjeto: "Sistema de Gestão para Clínica Odontológica",
    cliente: "Clínica Sorriso",
    descricao:
      "<p>Desenvolvemos um sistema completo de <strong>agendamento, prontuário e financeiro</strong> para a clínica.</p><h2>O desafio</h2><p>A clínica controlava tudo em planilhas, o que gerava conflitos de horários e perda de informações.</p><h2>A solução</h2><ul><li>Agenda online com confirmação automática</li><li>Prontuário digital</li><li>Relatórios financeiros em tempo real</li></ul><blockquote>Reduzimos o tempo de atendimento administrativo pela metade.</blockquote>",
    imagemCapa: `${BASE}/img/case-1.svg`,
    depoimento:
      "A D3TEC entendeu nossa rotina e entregou exatamente o que precisávamos. Hoje não imaginamos trabalhar sem o sistema.",
    tags: resolveTags([1, 2, 3]),
    exibirAoPublico: true,
    featured: true,
  },
  {
    id: 2,
    nomeProjeto: "Site Institucional Responsivo",
    cliente: "Construtora Horizonte",
    descricao:
      "<p>Novo site institucional com portfólio de obras e formulário de contato integrado.</p>",
    imagemCapa: "", // testa o placeholder sem imagem
    depoimento: "", // testa sem depoimento
    tags: [],
    exibirAoPublico: true,
    featured: false,
  },
  {
    id: 3,
    nomeProjeto: "Aplicativo de Delivery Local",
    cliente: "",
    descricao: "<p>Aplicativo para pedidos de restaurantes da região.</p>",
    imagemCapa: `${BASE}/img/case-3.svg`,
    depoimento: "Nossas vendas aumentaram logo no primeiro mês.",
    tags: resolveTags([4]),
    exibirAoPublico: true,
    featured: false,
  },
].map((c) => ({
  ...c,
  createdAt: "2026-01-10T12:00:00Z",
  updatedAt: "2026-01-10T12:00:00Z",
}));

const byNewest = (a, b) =>
  b.createdAt.localeCompare(a.createdAt) || b.id - a.id;

/* -------------------------------- BLOG -------------------------------- */

const categorias = [
  { id: 1, nome: "Tecnologia", slug: "tecnologia" },
  { id: 2, nome: "Design", slug: "design" },
  { id: 3, nome: "Gestão de Projetos", slug: "gestao-de-projetos" },
];
const catById = (id) => categorias.find((c) => c.id === id) ?? null;

const lorem =
  "<p>Este é um parágrafo de exemplo para visualizar o layout do artigo. A D3TEC desenvolve sistemas, sites e automações sob medida para empresas de diferentes áreas.</p>";

const postBody = (titulo) =>
  `<p>${titulo} é um tema que vale a atenção de qualquer equipe de desenvolvimento.</p><h2>Por que isso importa</h2>${lorem}<ul><li>Primeiro ponto importante</li><li>Segundo ponto importante</li><li>Terceiro ponto importante</li></ul><h2>Como aplicar na prática</h2>${lorem}<blockquote>Boas práticas só funcionam quando viram hábito da equipe.</blockquote>${lorem}`;

const basePosts = [
  {
    titulo: "Como estruturar um projeto React escalável",
    slug: "como-estruturar-um-projeto-react-escalavel",
    autor: "Equipe D3TEC",
    imagemCapa: `${BASE}/img/post-1.svg`,
    categoriaId: 1,
    tagIds: [10, 14],
  },
  {
    titulo: "Princípios de UX para sistemas internos",
    slug: "principios-de-ux-para-sistemas-internos",
    autor: "Maria Souza",
    imagemCapa: `${BASE}/img/post-2.svg`,
    categoriaId: 2,
    tagIds: [11],
  },
  {
    titulo: "Metodologias ágeis em empresas juniores",
    slug: "metodologias-ageis-em-empresas-juniores",
    autor: "João Lima",
    imagemCapa: "",
    categoriaId: 3,
    tagIds: [13, 12],
  },
  {
    titulo:
      "Um título bem longo para testar quebra de linha e o corte de texto nos cards da listagem do blog",
    slug: "titulo-bem-longo-para-testar-quebra-de-linha",
    autor: "Equipe D3TEC",
    imagemCapa: `${BASE}/img/post-4.svg`,
    categoriaId: 1,
    tagIds: [10, 11, 12, 13, 14],
  },
  {
    titulo: "Post sem categoria e sem tags",
    slug: "post-sem-categoria-e-sem-tags",
    autor: "Ana Costa",
    imagemCapa: `${BASE}/img/post-5.svg`,
    categoriaId: null,
    tagIds: [],
  },
];

const extraPosts = Array.from({ length: 6 }, (_, i) => ({
  titulo: `Artigo de exemplo número ${i + 6}`,
  slug: `artigo-de-exemplo-${i + 6}`,
  autor: "Equipe D3TEC",
  imagemCapa: i % 2 === 0 ? `${BASE}/img/post-${(i % 5) + 1}.svg` : "",
  categoriaId: (i % 3) + 1,
  tagIds: [10 + (i % 5)],
}));

const posts = [...basePosts, ...extraPosts].map((p, i) => {
  const date = new Date(Date.UTC(2026, 9, 28 - i * 3, 12)).toISOString();
  return {
    id: i + 1,
    titulo: p.titulo,
    slug: p.slug,
    autor: p.autor,
    imagemCapa: p.imagemCapa,
    descricao: postBody(p.titulo),
    categoria: catById(p.categoriaId),
    tags: resolveTags(p.tagIds),
    exibirAoPublico: true,
    dataPublicacao: date,
    createdAt: date,
    updatedAt: date,
  };
});

/* ------------------------------ HELPERS ------------------------------- */

const svg = (label, c1, c2) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" fill="white" font-size="64" font-family="sans-serif" text-anchor="middle">${label}</text></svg>`;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
};

const json = (res, status, body) => {
  res.writeHead(status, { ...CORS, "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};

const empty = (res, status = 204) => {
  res.writeHead(status, CORS);
  res.end();
};

const readBody = (req) =>
  new Promise((resolve) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
  });

const readJson = async (req) => {
  try {
    return JSON.parse((await readBody(req)) || "{}");
  } catch {
    return {};
  }
};

const paginate = (list, url) => {
  const page = Number(url.searchParams.get("page") ?? 0);
  const size = Number(url.searchParams.get("size") ?? 9);
  return {
    content: list.slice(page * size, page * size + size),
    totalPages: Math.max(1, Math.ceil(list.length / size)),
    totalElements: list.length,
    number: page,
    size,
  };
};

// token falso, mas com o formato de JWT (o front lê o payload com atob)
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64");
const fakeToken = () =>
  `${b64({ alg: "none" })}.${b64({ name: ADMIN.name, email: ADMIN.email, sub: "1" })}.mock`;

const isLogged = (req) => /^Bearer .+/.test(req.headers.authorization ?? "");

/* ------------------------------- SERVER ------------------------------- */

createServer(async (req, res) => {
  const url = new URL(req.url, BASE);
  const path = url.pathname;
  const method = req.method;

  if (method === "OPTIONS") return empty(res);

  /* imagens */
  const img = path.match(/^\/img\/(case|post)-(\d+)\.svg$/);
  if (img) {
    const [, kind, n] = img;
    const colors =
      kind === "case" ? ["#2563eb", "#c026d3"] : ["#0ea5e9", "#7c3aed"];
    res.writeHead(200, { ...CORS, "Content-Type": "image/svg+xml" });
    return res.end(
      svg(`${kind === "case" ? "Capa do case" : "Capa do post"} ${n}`, ...colors)
    );
  }

  /* ------------------------------ AUTH ------------------------------- */

  if (path === "/api/v1/auth/login" && method === "POST") {
    const { email, password } = await readJson(req);
    if (email === ADMIN.email && password === ADMIN.password) {
      return json(res, 200, {
        token: fakeToken(),
        refreshToken: "mock-refresh-token",
        authenticated: true,
        mfaRequired: false,
        emailVerificationRequired: false,
        expiresInSeconds: 3600,
      });
    }
    return json(res, 401, { message: "Credenciais inválidas" });
  }

  if (path === "/api/v1/auth/logout" && method === "POST") return empty(res);

  if (path === "/api/v1/users/me" && method === "GET") {
    if (!isLogged(req)) return json(res, 401, { message: "Não autenticado" });
    return json(res, 200, {
      name: ADMIN.name,
      email: ADMIN.email,
      role: "ADMIN",
      permissions: [],
    });
  }

  /* ---------------------------- PÚBLICO ------------------------------ */

  // cases
  if (path === "/api/v1/cases" && method === "GET") {
    const list = cases.filter((c) => c.exibirAoPublico).sort(byNewest);
    return json(res, 200, paginate(list, url));
  }

  if (path === "/api/v1/cases/featured" && method === "GET") {
    const found = cases.find((c) => c.featured && c.exibirAoPublico);
    return found ? json(res, 200, found) : json(res, 404, {});
  }

  const caseDetail = path.match(/^\/api\/v1\/cases\/(\d+)$/);
  if (caseDetail && method === "GET") {
    const found = cases.find((c) => c.id === Number(caseDetail[1]));
    return found && found.exibirAoPublico
      ? json(res, 200, found)
      : json(res, 404, { message: "Not found" });
  }

  // blog: filtros
  if (path === "/api/v1/categorias") return json(res, 200, categorias);
  if (path === "/api/v1/tags") return json(res, 200, tags);

  // blog: listagem
  if (path === "/api/v1/posts" && method === "GET") {
    const search = (url.searchParams.get("search") ?? "").toLowerCase();
    const categoriaId = Number(url.searchParams.get("categoriaId") ?? 0);
    const tagIds = url.searchParams.getAll("tagIds").map(Number);

    const filtered = posts.filter((p) => {
      if (!p.exibirAoPublico) return false;
      if (search && !p.titulo.toLowerCase().includes(search)) return false;
      if (categoriaId && p.categoria?.id !== categoriaId) return false;
      if (tagIds.length && !tagIds.some((id) => p.tags.some((t) => t.id === id)))
        return false;
      return true;
    });

    return json(res, 200, paginate(filtered, url));
  }

  // blog: detalhe por slug
  const postDetail = path.match(/^\/api\/v1\/posts\/([^/]+)$/);
  if (postDetail && method === "GET") {
    const found = posts.find((p) => p.slug === decodeURIComponent(postDetail[1]));
    return found
      ? json(res, 200, found)
      : json(res, 404, { message: "Not found" });
  }

  /* ----------------------------- ADMIN ------------------------------- */

  if (path.startsWith("/api/v1/admin/")) {
    if (!isLogged(req)) return json(res, 401, { message: "Não autenticado" });

    // upload de imagem de capa: ignora o arquivo e devolve uma imagem do mock
    if (path === "/api/v1/admin/posts/upload-cover" && method === "POST") {
      await readBody(req);
      const n = (Math.floor(Math.random() * 3) + 1);
      return json(res, 200, { url: `${BASE}/img/case-${n}.svg` });
    }

    // tags
    if (path === "/api/v1/admin/tags" && method === "POST") {
      const { nome } = await readJson(req);
      const tag = { id: nextTagId++, nome: String(nome ?? "").trim() };
      if (!tag.nome) return json(res, 400, { message: "Nome obrigatório" });
      tags.push(tag);
      return json(res, 200, tag);
    }

    // cases: listagem (todos, inclusive não publicados)
    if (path === "/api/v1/admin/cases" && method === "GET") {
      return json(res, 200, paginate([...cases].sort(byNewest), url));
    }

    // cases: criar
    if (path === "/api/v1/admin/cases" && method === "POST") {
      const body = await readJson(req);
      if (!body.nomeProjeto?.trim() || !body.descricao?.trim()) {
        return json(res, 400, { message: "Nome e descrição são obrigatórios" });
      }
      const now = new Date().toISOString();
      const created = {
        id: nextCaseId++,
        nomeProjeto: body.nomeProjeto,
        cliente: body.cliente ?? "",
        descricao: body.descricao,
        imagemCapa: body.imagemCapa ?? "",
        depoimento: body.depoimento ?? "",
        tags: resolveTags(body.tagIds),
        exibirAoPublico: Boolean(body.exibirAoPublico),
        featured: Boolean(body.featured),
        createdAt: now,
        updatedAt: null,
      };
      if (created.featured) cases.forEach((c) => (c.featured = false));
      cases.push(created);
      return json(res, 200, created);
    }

    // cases: detalhe / editar / excluir
    const adminCase = path.match(/^\/api\/v1\/admin\/cases\/(\d+)$/);
    if (adminCase) {
      const idx = cases.findIndex((c) => c.id === Number(adminCase[1]));
      if (idx === -1) return json(res, 404, { message: "Case nao encontrado" });

      if (method === "GET") return json(res, 200, cases[idx]);

      if (method === "PUT") {
        const body = await readJson(req);
        if (!body.nomeProjeto?.trim() || !body.descricao?.trim()) {
          return json(res, 400, { message: "Nome e descrição são obrigatórios" });
        }
        if (body.featured) cases.forEach((c) => (c.featured = false));
        cases[idx] = {
          ...cases[idx],
          nomeProjeto: body.nomeProjeto,
          cliente: body.cliente ?? "",
          descricao: body.descricao,
          imagemCapa: body.imagemCapa ?? "",
          depoimento: body.depoimento ?? "",
          tags: resolveTags(body.tagIds),
          exibirAoPublico: Boolean(body.exibirAoPublico),
          featured: Boolean(body.featured),
          updatedAt: new Date().toISOString(),
        };
        return json(res, 200, cases[idx]);
      }

      if (method === "DELETE") {
        cases.splice(idx, 1);
        return empty(res);
      }
    }

    // blog (admin): só leitura
    if (path === "/api/v1/admin/posts" && method === "GET") {
      return json(res, 200, paginate(posts, url));
    }
    const adminPost = path.match(/^\/api\/v1\/admin\/posts\/(\d+)$/);
    if (adminPost && method === "GET") {
      const found = posts.find((p) => p.id === Number(adminPost[1]));
      return found ? json(res, 200, found) : json(res, 404, {});
    }

    // demais endpoints do admin não existem no mock
    return json(res, 404, { message: "Não implementado no mock" });
  }

  json(res, 404, { message: "Not found (mock)" });
}).listen(PORT, () => console.log(`Mock API em ${BASE}/api/v1`));