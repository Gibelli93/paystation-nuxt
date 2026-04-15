<template>
  <NuxtLayout name="admin">
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-xl font-semibold text-gray-900">Transações</h1>
          <p class="text-sm text-gray-500 mt-0.5">Acompanhe e gerencie todas as transações</p>
        </div>
        <button
          class="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md px-3 py-1.5 transition-colors"
          @click="refresh"
        >
          Atualizar
        </button>
      </div>

      <!-- Filtros -->
      <div class="flex gap-3">
        <input
          v-model="search"
          type="text"
          placeholder="Buscar por ID, e-mail ou documento..."
          class="flex-1 max-w-sm px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
        />
        <select
          v-model="statusFilter"
          class="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white"
        >
          <option value="">Todos os status</option>
          <option value="paid">Pago</option>
          <option value="pending">Pendente</option>
          <option value="refused">Recusado</option>
          <option value="refunded">Estornado</option>
          <option value="chargedback">Chargeback</option>
        </select>
      </div>

      <!-- Tabela -->
      <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 bg-gray-50">
              <th class="text-left px-4 py-3 font-medium text-gray-600">ID</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Cliente</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Valor</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Método</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Data</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr
              v-for="tx in transactions"
              :key="tx.id"
              class="hover:bg-gray-50 cursor-pointer transition-colors"
              @click="navigateTo(`/admin/transactions/${tx.id}`)"
            >
              <td class="px-4 py-3 font-mono text-xs text-gray-500">{{ tx.id.slice(0, 8) }}...</td>
              <td class="px-4 py-3 text-gray-900">{{ tx.customer }}</td>
              <td class="px-4 py-3 text-gray-900 font-medium">{{ formatCurrency(tx.amount) }}</td>
              <td class="px-4 py-3 text-gray-600">{{ tx.method }}</td>
              <td class="px-4 py-3">
                <TransactionStatusBadge :status="tx.status" />
              </td>
              <td class="px-4 py-3 text-gray-500">{{ formatDate(tx.date) }}</td>
            </tr>
            <tr v-if="transactions.length === 0">
              <td colspan="6" class="px-4 py-8 text-center text-gray-400">Nenhuma transação encontrada</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const search = ref('')
const statusFilter = ref('')

// TODO: substituir por chamada real à API do Directus
const transactions = ref([
  {
    id: 'abc12345-0000-0000-0000-000000000001',
    customer: 'João Silva',
    amount: 29700,
    method: 'Cartão',
    status: 'paid',
    date: new Date().toISOString(),
  },
  {
    id: 'abc12345-0000-0000-0000-000000000002',
    customer: 'Maria Souza',
    amount: 49900,
    method: 'PIX',
    status: 'pending',
    date: new Date().toISOString(),
  },
])

function formatCurrency(cents: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100)
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
}

function refresh() {
  // TODO: refetch
}
</script>
