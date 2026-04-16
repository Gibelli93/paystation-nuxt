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
          Oferta
        </h1>
        <code class="text-sm text-gray-500 font-mono">{{ route.params.id }}</code>
      </div>

      <!-- Loading -->
      <div
        v-if="loading && !offer"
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

      <template v-if="offer">
        <!-- Header -->
        <div class="bg-white rounded-xl border border-gray-200 p-5">
          <div class="flex items-center gap-3 mb-2">
            <h2 class="text-lg font-semibold text-gray-900">
              {{ offer.title }}
            </h2>
            <ClientStatusBadge :status="offer.status" />
          </div>
          <p
            v-if="offer.description"
            class="text-sm text-gray-600 mb-3"
          >
            {{ offer.description }}
          </p>
          <div class="flex gap-4 text-xs text-gray-500">
            <span>Offer ID: <code class="font-mono">{{ offer.offer_id }}</code></span>
            <span>Tipo: {{ offerTypeLabel(offer.offer_type) }}</span>
          </div>
        </div>

        <!-- Summary cards -->
        <div class="grid grid-cols-4 gap-4">
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Preço
            </p>
            <p class="text-2xl font-semibold text-gray-900">
              {{ formatPrice(offer.price) }}
            </p>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Parcelas
            </p>
            <p class="text-base font-medium text-gray-900">
              {{ offer.installments }}x
              <span
                v-if="offer.non_interest_installments"
                class="text-xs text-gray-500"
              >
                ({{ offer.non_interest_installments }}x s/ juros)
              </span>
            </p>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Transações
            </p>
            <p class="text-2xl font-semibold text-gray-900">
              {{ offer.transaction?.length ?? 0 }}
            </p>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Juros
            </p>
            <p class="text-base font-medium text-gray-900">
              {{ offer.interest_rate ? `${offer.interest_rate}%` : '—' }}
            </p>
          </div>
        </div>

        <!-- Métodos de pagamento -->
        <div class="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h2 class="text-sm font-semibold text-gray-900">
            Métodos de pagamento
          </h2>
          <div class="grid grid-cols-3 gap-4">
            <!-- Cartão -->
            <div class="border border-gray-200 rounded-lg p-4 space-y-2" :class="offer.creditcard ? 'bg-white' : 'bg-gray-50 opacity-60'">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-900">
                  Cartão
                </span>
                <span
                  class="text-xs px-1.5 py-0.5 rounded"
                  :class="offer.creditcard ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'"
                >
                  {{ offer.creditcard ? 'Ativo' : 'Inativo' }}
                </span>
              </div>
              <div
                v-if="offer.creditcard"
                class="text-xs text-gray-500 space-y-1"
              >
                <p v-if="offer.creditcard_discount">
                  Desconto: {{ offer.creditcard_discount }}{{ offer.creditcard_discount_type === 'percentage_off' ? '%' : ' (fixo)' }}
                </p>
                <p v-if="offer.creditcard_instructions">
                  {{ offer.creditcard_instructions }}
                </p>
              </div>
            </div>

            <!-- PIX -->
            <div class="border border-gray-200 rounded-lg p-4 space-y-2" :class="offer.pix ? 'bg-white' : 'bg-gray-50 opacity-60'">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-900">
                  PIX
                </span>
                <span
                  class="text-xs px-1.5 py-0.5 rounded"
                  :class="offer.pix ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'"
                >
                  {{ offer.pix ? 'Ativo' : 'Inativo' }}
                </span>
              </div>
              <div
                v-if="offer.pix"
                class="text-xs text-gray-500 space-y-1"
              >
                <p v-if="offer.pix_discount">
                  Desconto: {{ offer.pix_discount }}{{ offer.pix_discount_type === 'percentage_off' ? '%' : ' (fixo)' }}
                </p>
                <p v-if="offer.pix_instructions">
                  {{ offer.pix_instructions }}
                </p>
              </div>
            </div>

            <!-- Boleto -->
            <div class="border border-gray-200 rounded-lg p-4 space-y-2" :class="offer.boleto ? 'bg-white' : 'bg-gray-50 opacity-60'">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-900">
                  Boleto
                </span>
                <span
                  class="text-xs px-1.5 py-0.5 rounded"
                  :class="offer.boleto ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'"
                >
                  {{ offer.boleto ? 'Ativo' : 'Inativo' }}
                </span>
              </div>
              <div
                v-if="offer.boleto"
                class="text-xs text-gray-500 space-y-1"
              >
                <p v-if="offer.boleto_discount">
                  Desconto: {{ offer.boleto_discount }}{{ offer.boleto_discount_type === 'percentage_off' ? '%' : ' (fixo)' }}
                </p>
                <p v-if="offer.boleto_instructions">
                  {{ offer.boleto_instructions }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Assinatura (se habilitado) -->
        <div
          v-if="offer.subscription"
          class="bg-white rounded-xl border border-gray-200 p-5 space-y-3"
        >
          <h2 class="text-sm font-semibold text-gray-900">
            Assinatura
          </h2>
          <dl class="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div>
              <dt class="text-gray-500">
                Parcelas
              </dt>
              <dd class="text-gray-900">
                {{ offer.subscription_installments ?? '—' }}x
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                S/ juros
              </dt>
              <dd class="text-gray-900">
                {{ offer.subscription_non_interest_installments ?? '—' }}x
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Ciclos
              </dt>
              <dd class="text-gray-900">
                {{ offer.subscription_cycles ?? 'Indefinido' }}
              </dd>
            </div>
            <div v-if="offer.subscription_instructions">
              <dt class="text-gray-500">
                Instruções
              </dt>
              <dd class="text-gray-900">
                {{ offer.subscription_instructions }}
              </dd>
            </div>
          </dl>
        </div>

        <!-- URLs -->
        <div class="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h2 class="text-sm font-semibold text-gray-900">
            URLs
          </h2>
          <dl class="grid grid-cols-1 gap-y-2 text-sm">
            <div>
              <dt class="text-gray-500">
                URL do checkout
              </dt>
              <dd class="text-gray-900 font-mono break-all text-xs">
                <a
                  v-if="offer.offer_url"
                  :href="offer.offer_url"
                  target="_blank"
                  rel="noopener"
                  class="text-blue-600 hover:underline"
                >
                  {{ offer.offer_url }}
                </a>
                <span v-else>—</span>
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Redirect após pagamento
              </dt>
              <dd class="text-gray-900 font-mono break-all text-xs">
                {{ offer.payment_success_redirect_url ?? '—' }}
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

const { offer, loading, error, fetchOffer } = useOffer(id)

onMounted(fetchOffer)

function formatPrice(decimal: string) {
  const value = Number.parseFloat(decimal)
  if (Number.isNaN(value)) return '—'
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

function offerTypeLabel(type: string) {
  const labels: Record<string, string> = {
    default: 'Padrão',
    subscription: 'Assinatura',
    upsell: 'Upsell',
  }
  return labels[type] ?? type
}
</script>
