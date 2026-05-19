# Leitor de medição — Frontend

> Interface web para leitura inteligente de medidores de água e gás via IA (Google Gemini).

---

## Sumário

- [Visão Geral](#visão-geral)
- [Stack Tecnológica](#stack-tecnológica)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [Como Rodar Localmente](#como-rodar-localmente)
- [Arquitetura e Fluxos](#arquitetura-e-fluxos)
- [Páginas](#páginas)
- [Hooks](#hooks)
- [Libs](#libs)
- [Tipos](#tipos)
- [Autenticação e Sessão](#autenticação-e-sessão)
- [Integração com a API](#integração-com-a-api)

---

## Visão Geral

O **MeterRead** é o frontend de uma aplicação que permite ao usuário fotografar 
medidores de água ou gás e obter a leitura automaticamente por meio de 
inteligência artificial (Google Gemini). O backend é uma API REST em Go.

O frontend envia a imagem diretamente como arquivo (`multipart/form-data`) — 
a conversão para base64 é feita pelo backend, não pelo cliente.

**Funcionalidades principais:**

| Funcionalidade | Descrição |
|---|---|
| Cadastro / Login | Autenticação via JWT com armazenamento seguro em cookie |
| Upload de imagem | Envio de foto do medidor (arrastar, clicar ou câmera) |
| Leitura por IA | A API Go converte para base64, processa com Gemini e retorna o valor |
| Confirmação | O usuário pode revisar e corrigir o valor antes de salvar |
| Histórico | Listagem com filtro por tipo (água/gás) e busca |
| Dashboard | Resumo de estatísticas e leituras recentes |

---

## Stack Tecnológica

| Camada | Tecnologia | Versão |
|---|---|---|
| Framework | Next.js 14 (App Router) | 14.2.5 |
| Linguagem | TypeScript | ^5 |
| UI | React | ^18 |
| Estilização | Tailwind CSS | ^3.4.1 |
| HTTP Client | Axios | ^1.7.2 |
| Formulários | React Hook Form + Zod | ^7.52.1 / ^3.23.8 |
| Ícones | Lucide React | ^0.400.0 |
| Cookies | js-cookie | ^3.0.5 |
| Utilitários CSS | clsx + tailwind-merge | ^2.1.1 / ^2.4.0 |
| Fontes | Google Fonts (Syne + DM Sans) | — |
| Imagens externas | Cloudinary (via `next/image`) | — |

---

## Estrutura do Projeto

read-img-front/
├── app/
│   ├── layout.tsx              # Layout raiz (fontes, metadata global)
│   ├── globals.css             # Estilos globais + classes Tailwind customizadas
│   ├── page.tsx                # Landing page pública
│   ├── auth/
│   │   ├── layout.tsx          # Layout das páginas de autenticação
│   │   ├── login/page.tsx      # Página de login
│   │   └── register/page.tsx   # Página de cadastro
│   └── dashboard/
│       ├── layout.tsx          # Layout do dashboard (sidebar + guard de rota)
│       ├── page.tsx            # Home do dashboard (stats + leituras recentes)
│       ├── upload/page.tsx     # Fluxo de upload em 3 etapas
│       └── history/page.tsx    # Histórico com filtros e busca
├── hooks/
│   ├── useAuth.ts              # Registro, login, logout
│   └── useMeasures.ts          # Upload, confirmação, listagem
├── lib/
│   ├── api.ts                  # Instância Axios + gerenciamento de sessão
│   └── utils.ts                # cn(), formatDate(), extractError()
├── types/
│   └── index.ts                # Todos os tipos e interfaces TypeScript
├── .env.local                  # Variáveis de ambiente (não versionado)
├── .env.local.example          # Template de variáveis
├── next.config.js              # Configuração do Next.js (security headers + imagens)
├── tailwind.config.js          # Configuração do Tailwind (cores brand, animações)
├── tsconfig.json               # Configuração TypeScript com path alias @/*
└── package.json                # Dependências e scripts

---

## Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz:

```env
# URL base da API Go (backend)
NEXT_PUBLIC_API_URL=http://localhost:8080

# Em produção:
# NEXT_PUBLIC_API_URL=https://backend.com
```

> **Atenção:** O prefixo `NEXT_PUBLIC_` é obrigatório para variáveis 
> acessadas no browser. Nunca exponha segredos sem esse controle.

---

## Como Rodar Localmente

```bash
# 1. Clone e entre na pasta
git clone https://github.com/Anjsvf/read-img-front
cd read-img-front

# 2. Instale as dependências
npm install

# 3. Configure o ambiente
cp .env.local.example .env.local
# Edite NEXT_PUBLIC_API_URL para apontar para seu backend

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`.

### Scripts disponíveis

| Script | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com HMR |
| `npm run build` | Build de produção |
| `npm run start` | Servir o build de produção |
| `npm run lint` | Verificação de linting (ESLint) |

---

## Arquitetura e Fluxos

### Diagrama de rotas
/                           → Landing page (pública)
/auth/login                 → Formulário de login
/auth/register              → Formulário de cadastro
/dashboard                  → Home do dashboard (autenticado)
/dashboard/upload           → Fluxo de nova leitura
/dashboard/history          → Histórico de leituras

### Fluxo de autenticação
Usuário              LoginPage           useAuth            libs/api        API Go
│── preenche ────▶│                      │                   │              │
│                 │── login(email,pw) ───▶│                  │              │
│                 │                      │── POST /auth/login ──────────────▶│
│                 │                      │◀── { token, name, customer_code } ─│
│                 │                      │── setSession() ──▶│               │
│                 │                      │   cookie: meter_token             │
│                 │                      │   sessionStorage: meter_user      │
│◀── redirect /dashboard ───────────────────│                │               │

### Fluxo de upload (3 etapas)
Step 1 "select"       Step 2 "preview"      Step 3 "result"
┌─────────────────┐   ┌─────────────────┐   ┌─────────────────────┐
│ Tipo (água/gás) │   │ Pré-visualização│   │ Valor lido pela IA  │
│ + drop zone     │──▶│ da imagem       │──▶│ + campo para        │
│ + câmera mobile │   │ + botão enviar  │   │ confirmar/corrigir  │
└─────────────────┘   └─────────────────┘   └─────────────────────┘
│                        │
POST /upload             PATCH /confirm
(multipart/form-data)   (measure_uuid, value)
│
Backend converte para
base64 internamente,
envia ao Gemini e
faz upload no Cloudinary

### Guard de autenticação

O `DashboardLayout` verifica `isAuthenticated()` no `useEffect`. Se o token 
JWT não estiver presente no cookie, redireciona para `/auth/login`. 
O interceptor do Axios também redireciona automaticamente em qualquer `401`.

---

## Páginas

### `app/page.tsx` — Landing Page

Página pública com navbar, hero animado, cards de features e seção de tipos 
(água e gás). Não requer autenticação.

---

### `app/auth/login/page.tsx` — Login

**Validação (Zod):**
```ts
z.object({
  email:    z.string().email(),
  password: z.string().min(1),
})
```

Após login bem-sucedido, salva a sessão e redireciona para `/dashboard`.

---

### `app/auth/register/page.tsx` — Cadastro

**Validação (Zod):**
```ts
z.object({
  name:     z.string().min(2),
  email:    z.string().email(),
  password: z.string().min(6),
})
```

---

### `app/dashboard/layout.tsx` — Layout do Dashboard

- Guard de rota: redireciona para `/auth/login` se não autenticado
- Sidebar desktop (fixed, 256px) com logo, navegação e logout
- Header mobile com menu hamburguer
- Menu mobile overlay que fecha ao navegar

**Itens de navegação:**

| Rota | Label | Ícone |
|---|---|---|
| `/dashboard` | Início | LayoutDashboard |
| `/dashboard/upload` | Nova leitura | Upload |
| `/dashboard/history` | Histórico | History |

---

### `app/dashboard/page.tsx` — Home do Dashboard

Cards de estatísticas (total, água, gás, confirmadas) e as 5 leituras mais 
recentes com skeleton de loading.

---

### `app/dashboard/upload/page.tsx` — Nova Leitura

Fluxo em 3 etapas com indicador visual de progresso.

| Etapa | Ação |
|---|---|
| select | Seleciona tipo + imagem via drop zone, clique ou câmera (`capture="environment"`) |
| preview | Pré-visualiza a imagem antes de enviar |
| result | Exibe valor da IA, permite corrigir e confirmar |

---

### `app/dashboard/history/page.tsx` — Histórico

Filtros por tipo (ALL/WATER/GAS) e busca local. Cada card exibe thumbnail, 
tipo, status, data, UUID e link para a imagem no Cloudinary.

---

## Hooks

### `hooks/useAuth.ts`

```ts
const { register, login, logout, getUser, isAuthenticated } = useAuth()
```

| Função | Endpoint | Comportamento |
|---|---|---|
| `register(name, email, password)` | `POST /auth/register` | Salva sessão → `/dashboard` |
| `login(email, password)` | `POST /auth/login` | Salva sessão → `/dashboard` |
| `logout()` | — | Limpa sessão → `/auth/login` |
| `getUser()` | — | Lê objeto do usuário do `sessionStorage` |
| `isAuthenticated()` | — | Retorna `true` se o cookie JWT existir |

---

### `hooks/useMeasures.ts`

```ts
const { uploadImage, confirmReading, listMeasures } = useMeasures()
```

| Função | Endpoint | Payload |
|---|---|---|
| `uploadImage(file, type, datetime)` | `POST /upload` | `multipart/form-data` — arquivo direto, sem conversão no cliente |
| `confirmReading(uuid, value)` | `PATCH /confirm` | `{ measure_uuid, confirmed_value }` |
| `listMeasures(type?)` | `GET /measures/list` | Query param `measure_type` opcional |

---

## Libs

### `lib/api.ts`

**Interceptors:**

| Interceptor | Ação |
|---|---|
| Request | Injeta `Authorization: Bearer <token>` automaticamente |
| Response (erro 401) | Limpa sessão e redireciona para `/auth/login` |

**Sessão:**

| Função | Armazenamento | Descrição |
|---|---|---|
| `setSession(token, user)` | Cookie + sessionStorage | Persiste token e dados |
| `getToken()` | Cookie `meter_token` | Retorna JWT atual |
| `getUser()` | `sessionStorage` | Retorna objeto do usuário |
| `clearSession()` | Cookie + sessionStorage | Remove tudo |
| `isAuthenticated()` | Cookie | `true` se token existir |

**Cookie:**
```ts
{
  expires: 1,                                     // 1 dia
  secure: process.env.NODE_ENV === 'production',  // HTTPS em produção
  sameSite: 'strict',                             // Proteção CSRF
}
```

---

### `lib/utils.ts`

| Função | Descrição |
|---|---|
| `cn(...inputs)` | Merge de classes Tailwind (clsx + tailwind-merge) |
| `formatDate(dateStr)` | ISO 8601 → `DD/MM/YYYY HH:MM` em pt-BR |
| `extractError(error)` | Extrai `error_description` da API ou mensagem genérica |

---

## Tipos

```ts
type MeasureType = 'WATER' | 'GAS'

interface User {
  name: string
  email: string
  customer_code: string
  token: string
}

interface Measure {
  measure_uuid: string
  measure_datetime: string    // ISO 8601
  measure_type: MeasureType
  has_confirmed: boolean
  image_url: string           // URL Cloudinary
}

interface UploadResponse {
  image_url: string           // URL Cloudinary após upload
  measure_value: number       // Valor extraído pelo Gemini
  measure_uuid: string
}

interface AuthResponse {
  token: string
  expires_in: string
  customer_code: string
  name: string
}

interface APIError {
  error_code: string
  error_description: string
}
```

---

## Autenticação e Sessão

| Dado | Local | Motivo |
|---|---|---|
| JWT (`meter_token`) | Cookie | Persiste entre abas (1 dia); enviado pelo interceptor Axios |
| Dados do usuário (`meter_user`) | `sessionStorage` | Disponível só na aba atual; apagado ao fechar |

---

## Integração com a API

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| `POST` | `/auth/register` | ❌ | Cadastro |
| `POST` | `/auth/login` | ❌ | Login e JWT |
| `POST` | `/upload` | ✅ JWT | Envia arquivo — backend converte para base64 |
| `PATCH` | `/confirm` | ✅ JWT | Confirma ou corrige o valor |
| `GET` | `/measures/list` | ✅ JWT | Lista leituras do usuário autenticado |

---

## Design System

**Fontes:**
- `Syne` (700, 800) — títulos e números
- `DM Sans` (400, 500, 600) — corpo do texto

**Paleta:**
- `brand-*` — cor primária verde
- `slate-950` — fundo escuro principal
- `blue-400` — ícones de Água
- `orange-400` — ícones de Gás
- `green-400` — status Confirmado
- `yellow-400` — status Pendente
- `red-400` — erros

**Classes customizadas:**
- `glass` / `glass-hover` — glassmorphism
- `card` — cartão padrão
- `btn-primary` / `btn-secondary` — botões
- `input-field` — campos de formulário
- `animate-fade-in` / `animate-fade-up` — animações de entrada

---

*Documentação gerada em 19/05/2026.*