# D3TEC — Site (Frontend)

Site institucional e painel administrativo da **D3TEC**, empresa júnior de Ciência da Computação da UERN. A aplicação tem duas partes no mesmo projeto:

- **Site público:** home, sobre nós, serviços, cases de sucesso, blog, equipe, contato e política de privacidade.
- **Painel admin (`/admin`):** gestão de conteúdo (blog, cases, serviços, parceiros, indicadores, galeria), membros e diretorias, usuários, tarefas, gamificação, mensagens de contato e auditoria.

O backend é uma API REST separada (Java/Spring Boot + PostgreSQL), consumida sob o prefixo `/api/v1`.

## Stack

| Área | Tecnologia |
|---|---|
| Base | React 19, TypeScript, Vite |
| Estilos | Tailwind CSS v4, `tw-animate-css`, `@tailwindcss/typography` |
| Componentes | shadcn/ui (estilo `base-nova`) sobre `@base-ui/react`, ícones `lucide-react` |
| Rotas | React Router v7 |
| Dados | TanStack Query + Axios |
| Editor de texto | TipTap |
| Animações | `motion` e GSAP |
| Notificações | Sonner |
| Fontes | Sora (títulos) e Inter (texto) |

## Requisitos

- Node.js 22 (mesma versão usada no `Dockerfile`)
- npm
- Backend rodando, **ou** a API falsa descrita [mais abaixo](#rodando-o-front-sem-o-backend-api-falsa)

## Começando

```bash
# 1. instalar dependências
npm install

# 2. criar o arquivo de variáveis de ambiente
cp .env.example .env.local

# 3. subir o servidor de desenvolvimento
npm run dev
```

O site abre em `http://localhost:5173`.

### Variáveis de ambiente

| Variável | Onde é usada | Descrição |
|---|---|---|
| `VITE_API_URL` | Front (build e dev) | URL da API. Padrão no código: `http://localhost:8080/api/v1`. O `.env.example` sugere `http://localhost:8082/api/v1`, que é a porta do backend no perfil `dev` |
| `VITE_PUBLIC_SITE_URL` | Front (SEO) | URL pública do site, usada em canonical e Open Graph. Padrão: `https://d3tec.com.br` |
| `SITE_URL` | Scripts de build | Domínio usado no sitemap e nas páginas por rota |
| `SITEMAP_API_URL` | Scripts de build | API consultada no build para listar os posts. Padrão: `<SITE_URL>/api/v1` |

Arquivos `.env*` (exceto `.env.example`) não são versionados.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com HMR |
| `npm run build` | Checa os tipos (`tsc -b`), gera o bundle e depois executa `generate-sitemap` e `generate-route-html` |
| `npm run preview` | Serve o build localmente |
| `npm run lint` | Executa o ESLint |
| `npm run sitemap` | Gera apenas o `sitemap.xml` |

Os scripts de pós-build (`scripts/`) consultam a API para listar os posts publicados. Se a API estiver indisponível, o sitemap sai só com as páginas fixas e o build continua.

## Estrutura do projeto

```
src/
├── App.tsx                 # Rotas (lazy loading por página)
├── main.tsx                # Providers: Query, Tema, Auth, Toaster, ErrorBoundary
├── index.css               # Tailwind + design tokens (cores, fontes, sombras)
├── pages/                  # Uma pasta por domínio
│   ├── blog/               #   BlogPage, BlogPostPage, AdminBlogPage, AdminPostFormPage, components/
│   ├── cases/              #   CasesPage, CaseDetailPage, AdminCasesPage, AdminCaseFormPage, components/
│   ├── services/ members/ partners/ gallery/ gamification/ tasks/ ...
│   ├── auth/               #   Login, recuperação de senha, convite, layout e sidebar do admin
│   └── errors/             #   404, sessão expirada, erro de sistema
├── components/
│   ├── ui/                 # Primitivos shadcn (button, input, badge, card...)
│   ├── shared/             # Componentes reutilizáveis (SectionHeading, Modal, IconTile...)
│   ├── layout/             # Header, Footer, PageLayout
│   ├── effects/            # Efeitos visuais (ConstellationGrid, EdgeRing, ParticleField...)
│   ├── motion/             # Reveal, Stagger, CountUp
│   └── seo/                # Seo (title, meta, canonical, JSON-LD)
├── services/               # Chamadas à API (Axios) — um arquivo por recurso
├── hooks/                  # Hooks do TanStack Query — um arquivo por recurso
├── contexts/               # AuthContext e ThemeContext
├── lib/                    # utils (cn), seo, tratamento de erros
└── utils/                  # jwt, ícones
```

O alias `@/` aponta para `src/` (por exemplo, `import { http } from "@/services/api"`).

### Padrão de uma página

Cada domínio segue a mesma organização:

- `XPage.tsx`: página pública.
- `AdminXPage.tsx`: listagem no painel.
- `AdminXFormPage.tsx`: criação e edição.
- `components/`: componentes usados só por esse domínio.

O fluxo de dados é sempre **service → hook → página**: o service faz a chamada HTTP, o hook (TanStack Query) cuida de cache e estados de carregamento, e a página consome o hook.

## Rotas

### Site público

| Rota | Página |
|---|---|
| `/` | Home |
| `/sobre-nos` | Sobre nós |
| `/servicos` | Serviços |
| `/cases` | Cases de sucesso |
| `/cases/:id` | Detalhe do case |
| `/blog` | Blog |
| `/blog/:slug` | Publicação |
| `/equipe` | Equipe |
| `/contato` | Contato |
| `/politica-de-privacidade` | Política de privacidade |

### Painel admin

| Rota | Descrição |
|---|---|
| `/admin` | Login |
| `/admin/home` | Dashboard |
| `/admin/blog`, `/admin/cases`, `/admin/services`, `/admin/partners`, `/admin/indicadores` | Gestão de conteúdo (cada uma com `/new` e `/:id/edit`) |
| `/admin/galeria` | Galeria |
| `/admin/members`, `/admin/diretorias`, `/admin/users` | Membros, diretorias e usuários |
| `/admin/tasks` | Tarefas |
| `/admin/gamificacao/*` | Lançamentos, resultados, parâmetros e pontuação pessoal |
| `/admin/contacts` | Mensagens de contato |
| `/admin/auditoria` | Log de auditoria |

As rotas `/admin/*` (exceto o login e as telas de recuperação) ficam atrás do `ProtectedRoute`.

## Autenticação e permissões

- O login (`POST /auth/login`) devolve um token de acesso e um refresh token, guardados no `localStorage` (`access_token` e `refresh_token`).
- O Axios (`src/services/api.ts`) anexa o token em todas as requisições e tenta renovar a sessão automaticamente ao receber 401. Se a renovação falhar, o usuário é enviado para `/admin/sessao-expirada`.
- `AuthContext` carrega o usuário em `GET /users/me`, que retorna `name`, `email`, `role` e `permissions`.
- Usuários com role `ADMIN` têm acesso total. Os demais dependem das permissões, verificadas com `hasPermission("CASES_MANAGE")`, por exemplo.

## Design system

Os tokens ficam em `src/index.css`:

- **Cores:** escala `brand-50…950` (roxo) e as cores da marca `brand-blue`, `brand-electric`, `brand-violet`, `brand-magenta` e `brand-navy`.
- **Tipografia:** `font-heading` (Sora) para títulos e `font-sans` (Inter) para texto.
- **Sombras:** `shadow-card` e `shadow-card-hover`.
- **Tema escuro:** ativado pela classe `dark` (variante `dark:` do Tailwind), controlado pelo `ThemeContext`. Toda tela nova deve funcionar nos dois temas.

Convenções ao criar telas:

- Use as mesmas classes dos componentes existentes. Para listagens e detalhes, a referência são o blog (`BlogPostCard`, `BlogPostPage`) e os cases (`CaseCard`, `CaseDetailPage`).
- Páginas públicas devem renderizar o componente `Seo` (título, descrição, JSON-LD de breadcrumb).
- Use `Reveal` e `Stagger` para animações de entrada, e `PostCover` para capas com placeholder.
- Use `cn()` (`@/lib/utils`) para combinar classes.

## Rodando o front sem o backend (API falsa)

O arquivo `mock-api.mjs`, na raiz do projeto, é um servidor falso feito só para desenvolvimento. Ele permite ver e testar o site e o painel admin sem subir o backend, o banco de dados nem o Redis. Não faz parte do build e não deve ser usado em produção.

### Passo a passo

Use dois terminais abertos na raiz do projeto.

**Terminal 1: API falsa**

```bash
node mock-api.mjs
```

O terminal deve mostrar `Mock API em http://localhost:8080/api/v1`.

**Terminal 2: front**

```bash
npm run dev
```

### Login no painel admin

Acesse `/admin` e entre com:

| Campo | Valor |
|---|---|
| E-mail | `admin@admin.com` |
| Senha | `admin` |

Qualquer outro login retorna "Credenciais inválidas".

### O que o mock simula

| Área | Suporte |
|---|---|
| Cases públicos (`/cases`, `/cases/:id`) | Listagem e detalhe. Cases não publicados retornam 404 |
| Blog público (`/blog`, `/blog/:slug`) | Listagem com busca, filtros e paginação (11 posts), e detalhe por slug |
| Login, sessão e logout do admin | Sim |
| Admin de cases (`/admin/cases`) | Criar, editar, excluir, destaque único e tags. O upload de capa devolve uma imagem de exemplo |
| Admin do blog (`/admin/blog`) | Somente leitura |
| Demais telas do admin (serviços, membros, dashboard etc.) | Não implementadas, então ficam vazias ou com erro |

Os dados ficam apenas na memória: ao reiniciar o mock, tudo volta ao estado inicial.

### Problemas comuns

- **A tela diz que não há conteúdo, ou o login falha.** Provavelmente o mock antigo ainda está rodando. O Node não recarrega o arquivo sozinho: pare o processo com `Ctrl+C` e inicie de novo.
- **Erro `EADDRINUSE` ao iniciar.** A porta 8080 já está em uso. Encerre o processo que a ocupa.
  - Windows (PowerShell): `netstat -ano | findstr :8080` e depois `taskkill /PID <pid> /F`
  - Linux/Mac: `lsof -ti:8080 | xargs kill -9`
- **O front não encontra a API.** Verifique se não existe um `.env` ou `.env.local` com `VITE_API_URL` apontando para outra porta (por exemplo, `8082`). Para usar outra porta, altere `PORT` no `mock-api.mjs` e defina `VITE_API_URL=http://localhost:<porta>/api/v1`.
- **Para voltar ao backend real.** Pare o mock, suba o backend (perfil `dev`, porta `8082`) e defina `VITE_API_URL=http://localhost:8082/api/v1` no `.env.local`.

## Build e deploy

### Docker

O `Dockerfile` usa dois estágios: compila o projeto com Node 22 e serve o `dist/` com Nginx.

```bash
docker build -t d3tec-frontend --build-arg VITE_API_URL=/api/v1 .
docker run -p 80:80 d3tec-frontend
```

O argumento `VITE_API_URL` é fixado no momento do build (padrão: `/api/v1`, para a API ser servida no mesmo domínio via proxy reverso).

### Deploy automático

O workflow `.github/workflows/deploy.yml` roda a cada push na branch `main` (ou manualmente) e executa, por SSH, o script `/usr/local/bin/deploy-d3tec-frontend` na VPS. Ele depende destes secrets do repositório:

- `DEPLOY_SSH_KEY`
- `DEPLOY_HOST`
- `DEPLOY_USER`
- `DEPLOY_PORT` (opcional, padrão 22)
- `DEPLOY_KNOWN_HOSTS` (opcional)

### SEO

No build, `scripts/generate-route-html.mjs` cria um `index.html` por rota fixa e por post do blog, com título e metatags corretos para buscadores e prévias sociais. O `sitemap.xml` é gerado pelo `scripts/generate-sitemap.mjs`.

O detalhe dos cases (`/cases/:id`) ainda **não** é pré-gerado nem entra no sitemap. Como o servidor precisa devolver o `index.html` do app para rotas desconhecidas, confirme que a configuração do Nginx na VPS tem esse fallback de SPA (`try_files $uri /index.html`).

## Contribuindo

1. Crie uma branch a partir da `main`.
2. Antes de abrir o PR, rode `npm run lint` e `npm run build` (o build já checa os tipos).
3. Teste a mudança nos temas claro e escuro e em telas pequenas.
4. Não suba arquivos `.env` nem o `mock-api.mjs` modificado com dados sensíveis.