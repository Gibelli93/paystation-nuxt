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
        <h1 class="text-xl font-semibold text-gray-900">Transação</h1>
        <code class="text-sm text-gray-500 font-mono">{{ route.params.id }}</code>
      </div>

      <div class="grid grid-cols-3 gap-4">
        <div class="bg-white rounded-xl border border-gray-200 p-5">
          <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">Valor</p>
          <p class="text-2xl font-semibold text-gray-900">R$ 297,00</p>
        </div>
        <div class="bg-white rounded-xl border border-gray-200 p-5">
          <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">Status</p>
          <TransactionStatusBadge status="paid" />
        </div>
        <div class="bg-white rounded-xl border border-gray-200 p-5">
          <p class="text-xs text-gray-500 uppercase tracking-wide mb-1">Método</p>
          <p class="text-base font-medium text-gray-900">Cartão de crédito</p>
        </div>
      </div>

      <!-- Timeline de eventos -->
      <div class="bg-white rounded-xl border border-gray-200 p-5">
        <h2 class="text-sm font-semibold text-gray-900 mb-4">Timeline</h2>
        <div class="space-y-4">
          <div
            v-for="event in events"
            :key="event.id"
            class="flex gap-3 text-sm"
          >
            <div class="flex-shrink-0 w-2 h-2 rounded-full bg-gray-400 mt-1.5" />
            <div>
              <p class="font-medium text-gray-800">{{ event.type }}</p>
              <p class="text-gray-500 text-xs">{{ formatDate(event.date) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const route = useRoute()

// TODO: buscar da API
const events = ref([
  { id: 1, type: 'payment_gateway_request', date: new Date().toISOString() },
  { id: 2, type: 'postback_received', date: new Date().toISOString() },
  { id: 3, type: 'webhook_sent', date: new Date().toISOString() },
])

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
}
</script>
