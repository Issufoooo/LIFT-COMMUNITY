# LIFT Community Platform — MVP (v1.0)

Plataforma de eventos desportivos e comunidade para Moçambique.

## O que está incluído nesta v1.0 (MVP)

- **Portal Público**: landing, listagem de eventos, detalhe de evento, loja.
- **Checkout completo**: modalidade → tamanho de camiseta → dados pessoais → pagamento **DebitoPay** (M-Pesa/e-Mola) → confirmação → QR Code.
- **Área do Participante**: dashboard, os meus bilhetes (QR Code), ranking, perfil com ligação ao Strava.
- **Painel Operacional**: scanner de QR Code para check-in no dia do evento, com **fila offline** (guarda check-ins localmente se a rede falhar e sincroniza sozinho quando voltar).
- **Painel Administrativo**: dashboard com métricas, CMS de eventos (criar/editar/publicar/ocultar/duplicar/eliminar), participantes com pesquisa e exportação para Excel.
- **Base de dados multi-tenant (SaaS-ready)**: todas as tabelas têm `organization_id`, preparado para outras comunidades desportivas usarem a mesma plataforma no futuro.
- **Arquitetura orientada por funcionalidades** (`src/features/*`), separando claramente cada domínio (events, checkout, profile, loyalty, admin, operations, payments, strava, store, auth).
- **RLS (Row Level Security)** completo no Supabase, isolando dados por organização e por papel (participant/staff/admin).

## O que fica para v1.5 / v2.0 (conforme roadmap)

Analytics/relatórios avançados, badges automáticos, CMS visual completo, PWA, Apple/Google Wallet, push notifications, marketplace de parceiros — a estrutura já está pronta para receber estas features sem refactor grande.

## Stack

React 19 + Vite + TypeScript + Tailwind CSS v4 + TanStack Query + Zustand + Supabase (Postgres, Auth, Storage, Realtime, Edge Functions) + DebitoPay.

## Como correr o projeto

```bash
npm install
cp .env.example .env
# preencher VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev
```

## Configurar o Supabase

1. Cria um projeto em [supabase.com](https://supabase.com).
2. Corre as migrations, por ordem, no SQL Editor do Supabase (ou via `supabase db push` com o CLI):
   - `supabase/migrations/0001_init.sql` — schema base (organizations, profiles, events, registrations, produtos, encomendas, pagamentos, fidelidade, notificações)
   - `supabase/migrations/0002_rls.sql` — políticas de segurança (RLS) multi-tenant
   - `supabase/migrations/0003_new_user_trigger.sql` — cria perfil automaticamente ao registar (associado à organização "LIFT")
3. Gera os tipos TypeScript reais (substitui o placeholder em `src/lib/supabase/database.types.ts`):
   ```bash
   supabase gen types typescript --project-id <o-teu-project-id> > src/lib/supabase/database.types.ts
   ```
4. Faz deploy das Edge Functions:
   ```bash
   supabase functions deploy debitopay-charge
   supabase functions deploy debitopay-webhook
   supabase functions deploy strava-oauth-callback
   ```
5. Configura os secrets do lado do servidor:
   ```bash
   supabase secrets set DEBITOPAY_API_URL=https://api.debitopay.co.mz/v1
   supabase secrets set DEBITOPAY_SECRET_KEY=xxxxx
   supabase secrets set DEBITOPAY_WEBHOOK_SECRET=xxxxx
   supabase secrets set STRAVA_CLIENT_ID=xxxxx
   supabase secrets set STRAVA_CLIENT_SECRET=xxxxx
   supabase secrets set APP_URL=https://o-teu-dominio.co.mz
   ```

## Nota sobre a integração DebitoPay

O ficheiro `supabase/functions/debitopay-charge/index.ts` assume um endpoint genérico
`POST /charges` com `{ method, phone, amount, reference, callback_url }`. Como já usas
a DebitoPay noutros projetos, ajusta o nome do endpoint e os campos exatos do payload
conforme a documentação/SDK que já tens — a lógica de negócio (criar pagamento
"pending", chamar a DebitoPay, esperar webhook, atualizar inscrição/encomenda) mantém-se igual.

O mesmo se aplica a `debitopay-webhook/index.ts`: ajustar o parsing do payload de
callback e o mecanismo de validação de assinatura conforme o que a DebitoPay define.

## Nota sobre o painel operacional

O scanner de check-in funciona offline: se a rede cair no local do evento, os
check-ins ficam guardados no dispositivo e sincronizam automaticamente assim que
a ligação voltar — não perde nenhum check-in.

## Estrutura de pastas

```
src/
  app/            # App.tsx com as rotas
  components/     # layout (4 painéis) + componentes partilhados
  features/       # um domínio por pasta: events, checkout, profile,
                   # loyalty, admin, operations, payments, strava, store, auth
  lib/supabase/   # cliente Supabase + tipos gerados
  types/          # tipos de domínio partilhados
supabase/
  migrations/     # schema + RLS + trigger de novo utilizador
  functions/      # Edge Functions (DebitoPay charge/webhook, Strava OAuth)
```
