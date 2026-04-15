<template>
  <NuxtLayout name="auth">
    <div class="w-full max-w-sm bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
      <div class="mb-8">
        <h1 class="text-2xl font-semibold text-gray-900">Paystation</h1>
        <p class="text-sm text-gray-500 mt-1">Acesse sua conta</p>
      </div>

      <form @submit.prevent="onSubmit" class="space-y-4">
        <div class="space-y-1">
          <label class="text-sm font-medium text-gray-700">E-mail</label>
          <input
            v-model="email"
            type="email"
            autocomplete="email"
            class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            placeholder="seu@email.com"
          />
        </div>

        <div class="space-y-1">
          <label class="text-sm font-medium text-gray-700">Senha</label>
          <input
            v-model="password"
            type="password"
            autocomplete="current-password"
            class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-gray-900 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors"
        >
          {{ loading ? 'Entrando...' : 'Entrar' }}
        </button>
      </form>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const email = ref('')
const password = ref('')
const loading = ref(false)

async function onSubmit() {
  loading.value = true
  // TODO: integrar com auth
  await navigateTo('/admin/transactions')
  loading.value = false
}
</script>
