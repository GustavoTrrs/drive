export const SITE_URL = (
  import.meta.env.VITE_PUBLIC_SITE_URL ?? "https://d3tec.com.br"
).replace(/\/+$/, "");

export const SITE_NAME = "D3TEC";
export const SITE_TAGLINE = "Desenvolvimento de sistemas";
export const SITE_LANGUAGE = "pt-BR";

export const DEFAULT_DESCRIPTION =
  "A D3TEC é a empresa júnior de Ciência da Computação da UERN. Desenvolvemos sistemas, sites e automações sob medida para empresas.";

export const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

export function pageTitle(section?: string) {
  return section
    ? `${section} | ${SITE_NAME} | ${SITE_TAGLINE}`
    : `${SITE_NAME} | ${SITE_TAGLINE}`;
}

/**
 * Títulos de conteúdo dinâmico muito longos são reduzidos para o restante
 * do título (marca + assinatura) continuar visível nos resultados de busca.
 */
export function articleTitle(rawTitle: string) {
  const clean = rawTitle.trim().replace(/\s+/g, " ");
  const max = 55;
  const short =
    clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
  return pageTitle(short);
}

export function canonicalUrl(path: string) {
  const clean = path === "/" ? "" : path.replace(/\/+$/, "");
  return `${SITE_URL}${clean || "/"}`;
}

export function absoluteUrl(path?: string) {
  if (!path) return DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function stripHtml(html?: string, max = 160) {
  if (!html) return DEFAULT_DESCRIPTION;
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return DEFAULT_DESCRIPTION;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  legalName: "D3TEC Empresa Júnior",
  url: SITE_URL,
  logo: `${SITE_URL}/logoHeader.svg`,
  description: DEFAULT_DESCRIPTION,
  email: "d3tec.ej@uern.br",
  sameAs: ["https://www.instagram.com/d3tec.ej/"],
  address: {
    "@type": "PostalAddress",
    addressRegion: "RN",
    addressCountry: "BR",
  },
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: SITE_LANGUAGE,
  publisher: {
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
  },
};

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function articleJsonLd(input: {
  title: string;
  description: string;
  path: string;
  image?: string;
  author?: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: input.description,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl(input.path),
    },
    image: input.image ? [absoluteUrl(input.image)] : [DEFAULT_IMAGE],
    datePublished: input.publishedAt ?? undefined,
    dateModified: input.updatedAt ?? input.publishedAt ?? undefined,
    author: {
      "@type": "Person",
      name: input.author || SITE_NAME,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logoHeader.svg`,
      },
    },
    inLanguage: SITE_LANGUAGE,
  };
}
