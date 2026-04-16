import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@pinia/nuxt',
    '@nuxt/eslint',
  ],

  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['pinia-plugin-persistedstate'],
    },
  },

  // Rotas autenticadas funcionam como SPA
  routeRules: {
    '/admin/**': { ssr: false },
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      apiBase: '',
    },
  },

  typescript: {
    strict: true,
  },
})
