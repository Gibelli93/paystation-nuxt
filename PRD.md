# PRD — Paystation Admin

**Versão:** 0.1  
**Data:** Abril 2026  
**Status:** Em construção

---

## 1. Contexto e motivação

O Paystation é hoje um sistema de pagamentos construído sobre o Directus v11. O painel admin atual é o próprio Directus — funcional, mas limitado: sem identidade visual própria, sem permissionamento granular, sem UX pensada para operação de pagamentos, e sem capacidade de evoluir para um produto de mercado.

O objetivo é substituir o Directus como interface de gestão e evoluir o produto para uma **plataforma operacional de pagamentos** — com potencial de ser aberta ao mercado no modelo Hotmart / Mercado Pago.

---

## 2. Ecossistema atual

| Repositório | Função | Stack |
|---|---|---|
| `quero-edu/paystation` | Backend + business logic (Directus v11) | Node.js 22, TypeScript, PostgreSQL, Redis, BullMQ |
| `quero-edu/paystation-client` | Checkout iframe para o comprador final | Nuxt 4, Vue 3, TypeScript |
| `quero-edu/payment-gateway` | Processador de pagamentos (Pagarme, Adyen, Stark Bank) | Ruby on Rails 7, PostgreSQL, Sidekiq, Kafka |
| `Gibelli93/paystation-nuxt` | **Este projeto — novo admin** | Nuxt 4, Vue 3, TypeScript |

---

## 3. Objetivo do produto

Construir um **admin operacional de pagamentos** que:

1. Substitua o Directus como interface de gestão interna
2. Tenha UX pensada para operação diária (suporte, financeiro, engenharia)
3. Tenha permissionamento granular por papel e ação
4. Mostre dados próximos de tempo real nas tabelas operacionais
5. Esteja arquitetado para ser aberto ao mercado futuramente

---

## 4. Usuários e perfis

| Perfil | Necessidades principais |
|---|---|
| **Admin** | Acesso total, configurações do sistema |
| **Finance** | Transações, recebíveis, exportações, estornos |
| **Support** | Buscar transações, ver timeline, reenviar webhooks |
| **Developer** | API keys, webhooks, logs de integração |
| **Analyst** | Relatórios, exportações, visão agregada |
| **Read-only** | Visualização sem ações |

---

## 5. Módulos do produto

### 5.1 Auth & Identity
- Login com e-mail e senha
- Gestão de sessão (token Bearer via Directus)
- Troca de senha, logout

### 5.2 Organizations / Clients
- Listagem de clientes (merchants)
- Detalhe: configurações, tokens, branding, webhooks
- Criar / editar / arquivar cliente
- Visualizar `client_token` e `webhook_token`

### 5.3 Team Members
- Usuários vinculados a cada client
- Convidar usuário por e-mail
- Definir papel (role)

### 5.4 Roles & Permissions
- Papéis pré-definidos (Admin, Finance, Support, Developer, Analyst, Read-only)
- Permissões por ação (ver, exportar, estornar, reenviar webhook, etc.)
- Futuro: permissões customizadas por recurso

### 5.5 Transactions
- Listagem com filtros (status, método, data, cliente, valor)
- Busca por ID, e-mail, documento, referência
- Detalhe: dados do comprador, oferta, pagamento, split
- Timeline de eventos (payment_gateway_request, postback, webhook)
- Status NFS-e e assinatura (recurrence)
- Ações: estornar, reenviar webhook
- Auto-refresh a cada 15s com indicação visual
- Exportação CSV

### 5.6 Customers
- Listagem de compradores
- Detalhe: dados pessoais, histórico de transações, cartões salvos

### 5.7 Offers / Catalog
- Listagem de ofertas por cliente
- Detalhe: preço, métodos habilitados, split rule, order bump, upsell
- Criar / editar oferta
- Configurar parcelamento, desconto por método

### 5.8 Coupons
- Listagem com status (published, expired, archived)
- Criar cupom (percentual ou valor fixo)
- Controle de limite de uso e validade

### 5.9 Split Rules & Receivers
- Listagem de regras de split
- Criar / editar regra (máx. 5 receivers, soma = 100%)
- Gestão de receivers (dados bancários, representante legal)

### 5.10 Events / Audit Log
- Timeline de eventos por transação
- Log de auditoria de ações do admin

### 5.11 Webhooks & Integrations
- Visualizar webhooks enviados e status
- Reenviar webhook manualmente
- Futuramente: API keys, developer console

### 5.12 Queue Health (operacional)
- Visualização das filas BullMQ (postback, nfse, client_postback, recurrence)
- Jobs pendentes, falhos, processados

---

## 6. Stack técnica

| Camada | Escolha | Justificativa |
|---|---|---|
| Framework | Nuxt 4 | Stack dominada pelo time, alinhado com paystation-client |
| Linguagem | TypeScript strict | Consistência com os outros projetos |
| UI Components | shadcn-vue | Componentes copiáveis, controle total, sem lock-in |
| Estilização | Tailwind CSS v4 | Padrão já estabelecido |
| Estado | Pinia | Padrão Vue ecosystem |
| Formulários | vee-validate + zod | Validação tipada, alinhado com paystation-client |
| Tabelas | TanStack Table (Vue) | Flexibilidade para tabelas complexas com sort/filter/pagination |
| HTTP | $fetch / ofetch | Nativo do Nuxt, sem dependência extra |
| Persistência de auth | pinia-plugin-persistedstate | Token sobrevive ao reload |
| Renderização | SPA-like em /admin/** | ssr: false via routeRules |

---

## 7. Arquitetura de pastas

```
app/
  assets/css/         # Tailwind e variáveis globais
  components/         # Componentes reutilizáveis
    ui/               # Componentes base (shadcn-vue)
    shared/           # Componentes de domínio compartilhados
  composables/        # Lógica reutilizável (useApi, useTransactions, etc.)
  layouts/
    admin.vue         # Layout com sidebar (rotas autenticadas)
    auth.vue          # Layout centralizado (login)
  middleware/
    auth.ts           # Protege rotas /admin/**
  pages/
    login.vue
    admin/
      transactions/
      clients/
      offers/
      coupons/
      receivers/
      split-rules/
      settings/
  stores/
    auth.ts           # Usuário autenticado e token
  types/              # Interfaces TypeScript do domínio
```

---

## 8. Integração com o backend

**Fase 1 (atual):** O novo admin consome diretamente a **Directus REST API** do Paystation existente.

- Autenticação: `POST /auth/login` → Bearer token
- Dados: `GET /items/{collection}` com filtros Directus
- Ações: `PATCH /items/{collection}/{id}`

Isso permite migrar o frontend sem tocar no backend.

**Fase futura:** Migração gradual do backend para fora do Directus, módulo por módulo, com o admin já preparado para a mudança de contrato de API.

---

## 9. Roadmap de construção

### Fase 1 — Fundação (atual)
- [x] Scaffold Nuxt 4 + Tailwind + Pinia
- [x] Layout admin + auth
- [x] Página de login (estrutura)
- [x] Transactions list + detail (dados mock)
- [x] Middleware de auth
- [x] Composable useApi
- [ ] pinia-plugin-persistedstate (token persiste no reload)
- [ ] shadcn-vue setup (Button, Input, Badge, Table)
- [ ] Integração real com Directus API (auth + transactions)
- [ ] Clients list + detail
- [ ] Offers list

### Fase 2 — Operação forte
- [ ] Filtros avançados e busca global
- [ ] Paginação nas tabelas
- [ ] Exportação CSV
- [ ] Auto-refresh nas tabelas operacionais
- [ ] Timeline completa de transações (Events)
- [ ] Ação de estorno
- [ ] Reenvio de webhook
- [ ] Coupons (CRUD completo)
- [ ] Split Rules + Receivers (CRUD completo)
- [ ] Masking de dados sensíveis por role

### Fase 3 — Produto de mercado
- [ ] Permissionamento por role e ação
- [ ] Queue health (BullMQ)
- [ ] API Keys + developer console
- [ ] Onboarding de novo merchant
- [ ] Billing / planos
- [ ] Documentação pública
- [ ] Suporte / central de ajuda

---

## 10. Princípios de desenvolvimento

1. **Um passo de cada vez** — cada feature é validada antes de avançar
2. **Dados reais o quanto antes** — trocar mocks por Directus API cedo
3. **Sem Directus para sempre** — API layer desacoplada para facilitar migração futura
4. **Permissionamento desde o início** — `organization_id` em tudo desde a Fase 1
5. **Não inventar o que já existe** — reusar patterns do paystation-client quando aplicável
