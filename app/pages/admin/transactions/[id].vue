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
          Transação
        </h1>
        <code class="text-sm text-gray-500 font-mono">{{ route.params.id }}</code>
      </div>

      <!-- Loading -->
      <div
        v-if="loading && !transaction"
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

      <template v-if="transaction">
        <!-- Summary cards -->
        <div class="grid grid-cols-4 gap-4">
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Valor
            </p>
            <p class="text-2xl font-semibold text-gray-900">
              {{ formatCurrency(transaction.amount) }}
            </p>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Status
            </p>
            <TransactionStatusBadge :status="transaction.status" />
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Método
            </p>
            <p class="text-base font-medium text-gray-900">
              {{ methodLabel }}
            </p>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Parcelas
            </p>
            <p class="text-base font-medium text-gray-900">
              {{ transaction.installments }}x
            </p>
          </div>
        </div>

        <!-- Comprador -->
        <div class="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h2 class="text-sm font-semibold text-gray-900">
            Comprador
          </h2>
          <dl class="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div>
              <dt class="text-gray-500">
                Nome
              </dt>
              <dd class="text-gray-900">
                {{ transaction.customer_data?.name ?? '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                E-mail
              </dt>
              <dd class="text-gray-900">
                {{ transaction.customer_email ?? transaction.customer_data?.email ?? '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Documento
              </dt>
              <dd class="text-gray-900 font-mono">
                {{ transaction.customer_data?.document ?? '—' }}
                <span
                  v-if="transaction.customer_data?.document_type"
                  class="text-gray-400 text-xs uppercase ml-1"
                >
                  {{ transaction.customer_data.document_type }}
                </span>
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Telefone
              </dt>
              <dd class="text-gray-900 font-mono">
                {{ transaction.customer_data?.phone ?? '—' }}
              </dd>
            </div>
            <div
              v-if="addressLine"
              class="col-span-2"
            >
              <dt class="text-gray-500">
                Endereço
              </dt>
              <dd class="text-gray-900">
                {{ addressLine }}
              </dd>
            </div>
          </dl>
        </div>

        <!-- Oferta + resumo -->
        <div class="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h2 class="text-sm font-semibold text-gray-900">
            Oferta
          </h2>
          <dl class="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div>
              <dt class="text-gray-500">
                Produto
              </dt>
              <dd class="text-gray-900">
                {{ transaction.meta_data?.item?.name ?? '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Subtotal
              </dt>
              <dd class="text-gray-900">
                {{ transaction.meta_data?.order_summary?.subtotal != null ? formatCurrency(transaction.meta_data.order_summary.subtotal) : '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Desconto
              </dt>
              <dd class="text-gray-900">
                {{ transaction.meta_data?.order_summary?.discount != null ? formatCurrency(transaction.meta_data.order_summary.discount) : '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Total
              </dt>
              <dd class="text-gray-900 font-semibold">
                {{ transaction.meta_data?.order_summary?.total != null ? formatCurrency(transaction.meta_data.order_summary.total) : '—' }}
              </dd>
            </div>
          </dl>
        </div>

        <!-- Pagamento -->
        <div class="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h2 class="text-sm font-semibold text-gray-900">
            Pagamento
          </h2>
          <dl class="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div>
              <dt class="text-gray-500">
                Adquirente
              </dt>
              <dd class="text-gray-900">
                {{ transaction.acquirer_name ?? '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Pago em
              </dt>
              <dd class="text-gray-900">
                {{ transaction.paid_at ? formatDate(transaction.paid_at) : '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Acquirer ID
              </dt>
              <dd class="text-gray-900 font-mono text-xs">
                {{ transaction.acquirer_id ?? '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-gray-500">
                Gateway ID
              </dt>
              <dd class="text-gray-900 font-mono text-xs">
                {{ transaction.payment_gateway_id ?? '—' }}
              </dd>
            </div>
          </dl>
        </div>

        <!-- Timeline -->
        <div class="bg-white rounded-xl border border-gray-200 p-5">
          <h2 class="text-sm font-semibold text-gray-900 mb-4">
            Timeline ({{ transaction.event.length }})
          </h2>
          <div
            v-if="transaction.event.length === 0"
            class="text-sm text-gray-400"
          >
            Nenhum evento registrado
          </div>
          <div
            v-else
            class="space-y-4"
          >
            <div
              v-for="event in sortedEvents"
              :key="event.id"
              class="flex gap-3 text-sm"
            >
              <div class="flex-shrink-0 w-2 h-2 rounded-full bg-gray-400 mt-1.5" />
              <div>
                <p class="font-medium text-gray-800">
                  {{ eventTypeLabel(event.type) }}
                </p>
                <p class="text-gray-500 text-xs">
                  {{ formatDate(event.date_created) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const route = useRoute()
const id = computed(() => route.params.id as string)

const { transaction, loading, error, fetchTransaction } = useTransaction(id)

onMounted(fetchTransaction)

const methodLabels: Record<string, string> = {
  pix: 'PIX',
  card: 'Cartão',
  credit_card: 'Cartão',
  boleto: 'Boleto',
}

const eventTypeLabels: Record<string, string> = {
  request_received: 'Requisição recebida',
  webhook_notification_sent: 'Webhook enviado',
  postback_received: 'Postback recebido',
  payment_gateway_request: 'Gateway consultado',
  payment_paid: 'Pagamento confirmado',
  payment_refused: 'Pagamento recusado',
  payment_refunded: 'Pagamento estornado',
}

const methodLabel = computed(() => {
  const t = transaction.value?.type
  if (!t) return '—'
  return methodLabels[t] ?? t
})

const addressLine = computed(() => {
  const addr = transaction.value?.customer_data?.address
  if (!addr) return ''
  const parts = [
    [addr.street, addr.number].filter(Boolean).join(', '),
    addr.neighborhood,
    [addr.city, addr.state].filter(Boolean).join(' - '),
    addr.zip_code,
  ].filter(Boolean)
  return parts.join(' · ')
})

const sortedEvents = computed(() =>
  [...(transaction.value?.event ?? [])].sort(
    (a, b) => new Date(a.date_created).getTime() - new Date(b.date_created).getTime(),
  ),
)

function eventTypeLabel(type: string) {
  return eventTypeLabels[type] ?? type
}

function formatCurrency(cents: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100)
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
}
</script>
