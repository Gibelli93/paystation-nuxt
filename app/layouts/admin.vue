<template>
  <div class="min-h-screen bg-gray-50 flex">
    <!-- Sidebar -->
    <aside class="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div class="h-16 flex items-center px-6 border-b border-gray-200">
        <span class="text-lg font-semibold text-gray-900">Paystation</span>
      </div>
      <nav class="flex-1 p-4 space-y-1">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          active-class="bg-gray-100 text-gray-900"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
    </aside>

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-w-0">
      <header class="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
        <slot name="header" />
        <div class="flex items-center gap-4 ml-auto">
          <div class="text-right leading-tight">
            <div class="text-sm font-medium text-gray-900">
              {{ authStore.user?.name ?? '—' }}
            </div>
            <div class="text-xs text-gray-500">
              {{ authStore.user?.role ?? '' }}
            </div>
          </div>
          <button
            class="text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md px-3 py-1.5 transition-colors"
            @click="authStore.logout()"
          >
            Sair
          </button>
        </div>
      </header>

      <main class="flex-1 p-6 overflow-auto">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
const authStore = useAuthStore()

const navItems = [
  { label: 'Transações', to: '/admin/transactions' },
  { label: 'Clientes', to: '/admin/clients' },
  { label: 'Ofertas', to: '/admin/offers' },
  { label: 'Cupons', to: '/admin/coupons' },
  { label: 'Recebedores', to: '/admin/receivers' },
  { label: 'Regras de Split', to: '/admin/split-rules' },
]
</script>
