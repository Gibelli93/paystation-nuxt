<template>
  <NuxtLayout name="auth">
    <div class="w-full max-w-sm bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
      <div class="mb-8">
        <h1 class="text-2xl font-semibold text-gray-900">Paystation</h1>
        <p class="text-sm text-gray-500 mt-1">Acesse sua conta</p>
      </div>

      <form class="space-y-4" @submit.prevent="onSubmit">
        <div class="space-y-1">
          <label class="text-sm font-medium text-gray-700">E-mail</label>
          <input
            v-model="email"
            type="email"
            autocomplete="email"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            placeholder="seu@email.com"
          >
        </div>

        <div class="space-y-1">
          <label class="text-sm font-medium text-gray-700">Senha</label>
          <input
            v-model="password"
            type="password"
            autocomplete="current-password"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            placeholder="••••••••"
          >
        </div>

        <p
          v-if="errorMessage"
          class="text-sm text-red-600"
          role="alert"
        >
          {{ errorMessage }}
        </p>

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

interface LoginResponse {
  data: {
    access_token: string
    expires: number
    refresh_token: string
  }
}

interface DirectusMeResponse {
  data: {
    id: string
    email: string
    first_name: string | null
    last_name: string | null
    role: { name: string } | null
  }
}

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')

const config = useRuntimeConfig()
const authStore = useAuthStore()

// Se já está logado, pula login direto pro admin
onMounted(() => {
  if (authStore.isAuthenticated) {
    navigateTo('/admin/transactions')
  }
})

async function onSubmit() {
  loading.value = true
  errorMessage.value = ''
  try {
    // 1. Autenticar no Directus (mode: 'json' => token no body, não cookie)
    const loginRes = await $fetch<LoginResponse>('/auth/login', {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: {
        email: email.value,
        password: password.value,
        mode: 'json',
      },
    })
    const token = loginRes.data.access_token

    // 2. Buscar dados do usuário autenticado
    const meRes = await $fetch<DirectusMeResponse>('/users/me', {
      baseURL: config.public.apiBase,
      query: { fields: 'id,email,first_name,last_name,role.name' },
      headers: { Authorization: `Bearer ${token}` },
    })
    const u = meRes.data

    authStore.setAuth({
      user: {
        id: u.id,
        email: u.email,
        name: [u.first_name, u.last_name].filter(Boolean).join(' ') || u.email,
        role: u.role?.name ?? 'Unknown',
      },
      token,
    })

    await navigateTo('/admin/transactions')
  }
  catch (e: unknown) {
    const err = e as { data?: { errors?: Array<{ message: string }> }, message?: string }
    errorMessage.value
      = err?.data?.errors?.[0]?.message
        ?? err?.message
        ?? 'Falha ao entrar. Verifique suas credenciais.'
  }
  finally {
    loading.value = false
  }
}
</script>
