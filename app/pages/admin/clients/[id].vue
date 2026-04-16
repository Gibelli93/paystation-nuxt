<template>
  <NuxtLayout name="admin">
    <div class="space-y-6 max-w-4xl">
      <div class="flex items-center gap-4">
        <button
          class="text-sm text-gray-500 hover:text-gray-900 transition-colors"
          @click="$router.back()"
        >
          ← Voltar
        </button>
        <h1 class="text-xl font-semibold text-gray-900">
          Cliente
        </h1>
        <code class="text-sm text-gray-500 font-mono">{{ route.params.id }}</code>
      </div>

      <!-- Loading -->
      <div
        v-if="loading && !client"
        class="text-sm text-gray-400"
      >
        Carregando...
      </div>

      <!-- Erro -->
      <div
        v-if="error"
        class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3"
        role="alert"
      >
        {{ error }}
      </div>

      <template v-if="client">
        <!-- Cabeçalho do cliente -->
        <div class="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between">
          <div>
            <div class="flex items-center gap-3">
              <h2 class="text-lg font-semibold text-gray-900">
                {{ client.name }}
              </h2>
              <ClientStatusBadge :status="client.status" />
            </div>
            <p class="text-sm text-gray-500 mt-1 font-mono">
              {{ client.client_token }}
            </p>
          </div>
          <div class="flex gap-2">
            <div
              v-if="client.primary_color"
              class="w-8 h-8 rounded-md border border-gray-200"
              :style="{ background: client.primary_color }"
              :title="`Primária: ${client.primary_color}`"
            />
            <div
              v-if="client.secondary_color"
              class="w-8 h-8 rounded-md border border-gray-200"
              :style="{ background: client.secondary_color }"
              :title="`Secundária: ${client.secondary_color}`"
            />
          </div>
        </div>

        <!-- Summary cards -->
        <div class="grid grid-cols-4 gap-4">
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Integração
            </p>
            <p class="text-base font-medium text-gray-900">
              {{ client.integration_type ?? '—' }}
            </p>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Transações
            </p>
            <p class="text-2xl font-semibold text-gray-900">
              {{ client.transaction?.length ?? 0 }}
            </p>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Ofertas
            </p>
            <p class="text-2xl font-semibold text-gray-900">
              {{ client.offers?.length ?? 0 }}
            </p>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Criado em
            </p>
            <p class="text-base font-medium text-gray-900">
              {{ formatDate(client.date_created) }}
            </p>
          </div>
        </div>

        <!-- Tokens sensíveis -->
        <div class="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 class="text-sm font-semibold text-gray-900">
            Tokens
          </h2>

          <div>
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Client token
            </p>
            <div class="flex items-center gap-2">
              <code class="flex-1 bg-gray-50 border border-gray-200 rounded-md px-3 py-2 text-sm font-mono text-gray-900 truncate">
                {{ client.client_token }}
              </code>
              <button
                class="text-xs text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md px-3 py-2 transition-colors"
                @click="copy(client.client_token, 'client')"
              >
                {{ copied === 'client' ? 'Copiado!' : 'Copiar' }}
              </button>
            </div>
          </div>

          <div>
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Webhook token
            </p>
            <div class="flex items-center gap-2">
              <code class="flex-1 bg-gray-50 border border-gray-200 rounded-md px-3 py-2 text-sm font-mono text-gray-900 truncate">
                {{ webhookTokenShown && client.webhook_token ? client.webhook_token : maskToken(client.webhook_token) }}
              </code>
              <button
                class="text-xs text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md px-3 py-2 transition-colors"
                @click="webhookTokenShown = !webhookTokenShown"
              >
                {{ webhookTokenShown ? 'Ocultar' : 'Revelar' }}
              </button>
              <button
                class="text-xs text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md px-3 py-2 transition-colors disabled:opacity-50"
                :disabled="!client.webhook_token"
                @click="copy(client.webhook_token ?? '', 'webhook')"
              >
                {{ copied === 'webhook' ? 'Copiado!' : 'Copiar' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Webhooks -->
        <div class="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h2 class="text-sm font-semibold text-gray-900">
            Webhooks
          </h2>
          <dl class="grid grid-cols-1 gap-y-2 text-sm">
            <div>
              <dt class="text-gray-500">
                URL de notificação
              </dt>
              <dd class="text-gray-900 font-mono break-all text-xs">
                {{ client.webhook_notification_url ?? '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                URL da oferta
              </dt>
              <dd class="text-gray-900 font-mono break-all text-xs">
                {{ client.webhook_offer_url ?? '—' }}
              </dd>
            </div>
          </dl>
        </div>

        <!-- Contato -->
        <div class="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h2 class="text-sm font-semibold text-gray-900">
            Contato
          </h2>
          <dl class="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div>
              <dt class="text-gray-500">
                E-mail
              </dt>
              <dd class="text-gray-900">
                {{ client.email ?? '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Telefone
              </dt>
              <dd class="text-gray-900 font-mono">
                {{ client.number ?? '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                CNPJ
              </dt>
              <dd class="text-gray-900 font-mono">
                {{ client.cnpj ?? '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Endereço
              </dt>
              <dd class="text-gray-900">
                {{ client.address ?? '—' }}
              </dd>
            </div>
          </dl>
        </div>

        <!-- Configurações -->
        <div class="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h2 class="text-sm font-semibold text-gray-900">
            Configurações
          </h2>
          <dl class="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div>
              <dt class="text-gray-500">
                Expiração PIX (min)
              </dt>
              <dd class="text-gray-900">
                {{ client.pix_expiration_minutes ?? '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Expiração boleto (dias)
              </dt>
              <dd class="text-gray-900">
                {{ client.boleto_expiration_days ?? '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Emite NFS-e
              </dt>
              <dd class="text-gray-900">
                {{ formatBool(client.emit_nfse) }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Exibe termos
              </dt>
              <dd class="text-gray-900">
                {{ formatBool(client.show_terms) }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Exibe header
              </dt>
              <dd class="text-gray-900">
                {{ formatBool(client.show_header) }}
              </dd>
            </div>
          </dl>
        </div>
      </template>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const route = useRoute()
const id = computed(() => route.params.id as string)

const { client, loading, error, fetchClient } = useClient(id)

const webhookTokenShown = ref(false)
const copied = ref<'client' | 'webhook' | null>(null)

onMounted(fetchClient)

async function copy(value: string, key: 'client' | 'webhook') {
  if (!value) return
  try {
    await navigator.clipboard.writeText(value)
    copied.value = key
    setTimeout(() => {
      if (copied.value === key) copied.value = null
    }, 1500)
  }
  catch {
    // silencioso — permissão de clipboard pode falhar em contextos não seguros
  }
}

function maskToken(token: string | null) {
  if (!token) return '—'
  if (token.length <= 8) return '••••••••'
  return `${token.slice(0, 4)}${'•'.repeat(Math.max(token.length - 8, 8))}${token.slice(-4)}`
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(iso))
}

function formatBool(v: boolean | null | undefined) {
  if (v === true) return 'Sim'
  if (v === false) return 'Não'
  return '—'
}
</script>
