<template>
  <NuxtLayout name="admin">
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-xl font-semibold text-gray-900">
            Ofertas
          </h1>
          <p class="text-sm text-gray-500 mt-0.5">
            Produtos e serviços disponíveis no checkout
          </p>
        </div>
        <button
          class="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md px-3 py-1.5 transition-colors disabled:opacity-50"
          :disabled="loading"
          @click="load"
        >
          {{ loading ? 'Atualizando...' : 'Atualizar' }}
        </button>
      </div>

      <!-- Filtros -->
      <div class="flex gap-3">
        <input
          v-model="search"
          type="text"
          placeholder="Buscar por título ou ID..."
          class="flex-1 max-w-sm px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
        >
        <select
          v-model="statusFilter"
          class="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white"
        >
          <option value="">
            Todos os status
          </option>
          <option value="published">
            Publicado
          </option>
          <option value="draft">
            Rascunho
          </option>
          <option value="archived">
            Arquivado
          </option>
        </select>
      </div>

      <!-- Erro -->
      <div
        v-if="error"
        class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3"
        role="alert"
      >
        {{ error }}
      </div>

      <!-- Tabela -->
      <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 bg-gray-50">
              <th class="text-left px-4 py-3 font-medium text-gray-600">
                Título
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">
                Preço
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">
                Parcelas
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">
                Métodos
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">
                Tipo
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">
                Status
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-if="loading && offers.length === 0">
              <td colspan="6" class="px-4 py-8 text-center text-gray-400">
                Carregando...
              </td>
            </tr>
            <tr
              v-for="o in offers"
              v-else
              :key="o.id"
              class="hover:bg-gray-50 cursor-pointer transition-colors"
              @click="navigateTo(`/admin/offers/${o.id}`)"
            >
              <td class="px-4 py-3 text-gray-900 font-medium max-w-xs truncate">
                {{ o.title }}
              </td>
              <td class="px-4 py-3 text-gray-900">
                {{ formatPrice(o.price) }}
              </td>
              <td class="px-4 py-3 text-gray-600">
                {{ o.installments }}x
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-1.5">
                  <span
                    v-if="o.creditcard"
                    class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700"
                  >
                    Cartão
                  </span>
                  <span
                    v-if="o.pix"
                    class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-green-50 text-green-700"
                  >
                    PIX
                  </span>
                  <span
                    v-if="o.boleto"
                    class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-yellow-50 text-yellow-700"
                  >
                    Boleto
                  </span>
                </div>
              </td>
              <td class="px-4 py-3 text-gray-600">
                {{ offerTypeLabel(o.offer_type) }}
              </td>
              <td class="px-4 py-3">
                <ClientStatusBadge :status="o.status" />
              </td>
            </tr>
            <tr v-if="!loading && offers.length === 0 && !error">
              <td colspan="6" class="px-4 py-8 text-center text-gray-400">
                Nenhuma oferta encontrada
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'

definePageMeta({ layout: false })

const search = ref('')
const statusFilter = ref('')

const { offers, loading, error, fetchOffers } = useOffers()

async function load() {
  await fetchOffers({
    status: statusFilter.value || undefined,
    search: search.value || undefined,
  })
}

const debouncedLoad = useDebounceFn(load, 300)

onMounted(load)
watch([search, statusFilter], () => debouncedLoad())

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
