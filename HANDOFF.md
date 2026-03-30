# BaixaKids v2 — Handoff Document

> Repositório: https://github.com/danisouza322/baixakidsv2.git
> Projeto local: `c:\Users\Daniel\Documents\baixakids v2\baixakids`

---

## Status atual: BUILD COMPLETO, AGUARDANDO CREDENCIAIS

O código compila (`npm run build`) sem erros. As páginas precisam de credenciais reais do Supabase e Mercado Pago para funcionar.

---

## O que foi construído

### Rotas da loja (`/`)
- `/` — Biblioteca de imagens com filtros de categoria e idade, grid responsivo, skeleton loading
- `/meu-livro` — Seleção com drag-to-reorder, formulário de personalização (nome da criança), resumo do pedido
- `/checkout` — Endereço de entrega completo + botão Mercado Pago
- `/pedido/[id]` — Confirmação do pedido com status

### Auth
- `/login` — Google OAuth + Magic Link por e-mail

### Admin
- `/admin` — Painel com tabela de pedidos, filtros de status, estatísticas
- `/admin/pedidos/[id]` — Detalhes do pedido + galeria de imagens + botão Download ZIP + campo tracking

### APIs
- `POST /api/checkout` — Cria collection + order no Supabase + preferência no Mercado Pago
- `POST /api/webhooks/mercadopago` — Recebe notificação de pagamento e atualiza status para "paid"
- `POST /api/auth/google` — Inicia OAuth Google
- `POST /api/auth/magic-link` — Envia magic link por email
- `GET  /api/auth/callback` — Callback após auth
- `GET  /api/admin/orders/[id]/download` — Retorna URLs das imagens (admin baixa como ZIP no browser)
- `PATCH /api/admin/orders/[id]` — Atualiza status do pedido e código de rastreio

---

## Estrutura de arquivos

```
baixakids/
  src/
    app/
      (store)/          layout.tsx, page.tsx
      (store)/meu-livro/   page.tsx
      (store)/checkout/    page.tsx
      (store)/pedido/[id]/ page.tsx
      (auth)/login/        page.tsx
      (admin)/admin/       page.tsx
      (admin)/admin/pedidos/[id]/  page.tsx + OrderDetailClient.tsx
      api/checkout/        route.ts
      api/webhooks/mercadopago/  route.ts
      api/auth/google/     route.ts
      api/auth/magic-link/ route.ts
      api/auth/callback/   route.ts
      api/admin/orders/[id]/         route.ts (PATCH)
      api/admin/orders/[id]/download/ route.ts (GET)
      globals.css          Design system: cores, fontes, animações
      layout.tsx           Root layout com metadata SEO
    components/
      layout/Header.tsx    Logo + nav + contador do livro
      layout/BookBar.tsx   Barra fixa inferior com progresso
      book/ImageCard.tsx   Card com animação de add/remove
    store/
      bookStore.ts         Zustand store + localStorage persistence
    types/
      index.ts             Image, Collection, Order, ShippingAddress
    lib/supabase/
      client.ts            Browser client
      server.ts            Server client (SSR)
    proxy.ts               Auth middleware (Next.js 16 = proxy.ts)
  supabase-schema.sql      Schema completo com RLS
  next.config.ts           Turbopack root + image domains
  .env.local               Credenciais (preencher!)
```

---

## CONFIGURACAO OBRIGATORIA antes de usar

### 1. Editar `.env.local` com valores reais:

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...sua-anon-key...
SUPABASE_SERVICE_ROLE_KEY=eyJ...sua-service-role-key...
MERCADOPAGO_ACCESS_TOKEN=TEST-...seu-access-token...
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=TEST-...sua-public-key...
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_BOOK_PRICE_CENTS=2490
NEXT_PUBLIC_MIN_IMAGES=40
NEXT_PUBLIC_MAX_IMAGES=80
```

### 2. Supabase — Executar o schema

No dashboard Supabase > SQL Editor, executar o arquivo `supabase-schema.sql`.

### 3. Supabase Storage — Criar bucket

Dashboard > Storage > New Bucket:
- Nome: `images`
- Tipo: Public
- MIME types permitidos: `image/webp`, `image/jpeg`, `image/png`

### 4. Supabase Auth — Configurar Google OAuth

Dashboard > Auth > Providers > Google:
- Adicionar Client ID e Client Secret do Google Cloud Console
- URL de redirect: `https://SEU-PROJETO.supabase.co/auth/v1/callback`

### 5. Mercado Pago

Criar app em developers.mercadopago.com e pegar as credenciais de teste (TEST-...).

---

## Features que FALTAM implementar

### Alta prioridade
1. **Upload de imagens no admin** — Painel para fazer upload das ilustrações ao Supabase Storage. Sem isso, não há imagens para exibir.
2. **Layout auth** — Criar `src/app/(auth)/layout.tsx` (layout simples sem Header/BookBar).
3. **Layout admin** — Criar `src/app/(admin)/layout.tsx` (pode ter sidebar de navegação).

### Media prioridade
4. **Sincronizar localStorage para Supabase** — Quando usuario faz login, migrar a selecao local (bookStore) para uma collection no banco.
5. **Página not-found** — `src/app/not-found.tsx`
6. **Loading states** — Arquivos `loading.tsx` nas rotas principais.
7. **Email de confirmação** — Após pagamento aprovado, enviar email com resumo do pedido (usar Resend.com ou Supabase Emails).
8. **Responsividade mobile** — Revisar checkout e meu-livro em telas menores.

### Baixa prioridade / Fase 2
- Integração Melhor Envio para frete dinâmico
- Notificação WhatsApp após pedido
- CRUD de imagens no painel admin (adicionar, editar, desativar)
- Supabase Realtime na página de pedido

---

## Decisões de produto confirmadas

| Item             | Valor                    |
|------------------|--------------------------|
| Preço do livro   | R$ 24,90                 |
| Min. imagens     | 40                       |
| Max. imagens     | 80                       |
| Frete MVP        | Fixo R$ 19,90 (manual)   |
| PDF              | NÃO gerado pelo sistema  |
| Pagamento        | Mercado Pago             |
| Storage          | Supabase Storage         |
| Nome da marca    | BaixaKids                |

---

## Como rodar localmente

```bash
cd "c:\Users\Daniel\Documents\baixakids v2\baixakids"
npm run dev
# Acesse http://localhost:3000
```

## Como fazer build

```bash
npm run build
```
