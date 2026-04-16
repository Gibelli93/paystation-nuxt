<template>
  <NuxtLayout name="admin">
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-xl font-semibold text-gray-900">
            Clientes
          </h1>
          <p class="text-sm text-gray-500 mt-0.5">
            Merchants integrados ao Paystation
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
          placeholder="Buscar por nome, CNPJ ou token..."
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
                Nome
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">
                Token
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">
                CNPJ
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">
                Integração
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">
                Status
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">
                Criado
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-if="loading && clients.length === 0">
              <td colspan="6" class="px-4 py-8 text-center text-gray-400">
                Carregando...
              </td>
            </tr>
            <tr
              v-for="c in clients"
              v-else
              :key="c.id"
              class="hover:bg-gray-50 cursor-pointer transition-colors"
              @click="navigateTo(`/admin/clients/${c.id}`)"
            >
              <td class="px-4 py-3 text-gray-900 font-medium">
                {{ c.name }}
              </td>
              <td class="px-4 py-3 text-gray-500 font-mono text-xs">
                {{ c.client_token }}
              </td>
              <td class="px-4 py-3 text-gray-600 font-mono text-xs">
                {{ c.cnpj ?? '—' }}
              </td>
              <td class="px-4 py-3 text-gray-600">
                {{ c.integration_type ?? '—' }}
              </td>
              <td class="px-4 py-3">
                <ClientStatusBadge :status="c.status" />
              </td>
              <td class="px-4 py-3 text-gray-500">
                {{ formatDate(c.date_created) }}
              </td>
            </tr>
            <tr v-if="!loading && clients.length === 0 && !error">
              <td colspan="6" class="px-4 py-8 text-center text-gray-400">
                Nenhum cliente encontrado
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

const { clients, loading, error, fetchClients } = useClients()

async function load() {
  await fetchClients({
    status: statusFilter.value || undefined,
    search: search.value || undefined,
  })
}

const debouncedLoad = useDebounceFn(load, 300)

onMounted(load)
watch([search, statusFilter], () => debouncedLoad())

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(iso))
}
</script>
