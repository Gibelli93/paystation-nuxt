/**
 * Habilita persistência do Pinia via pinia-plugin-persistedstate.
 * Só roda no cliente (.client) porque depende de localStorage.
 *
 * Usado pela auth store (persist: true) para manter token e user
 * entre reloads.
 */
import { createPersistedState } from 'pinia-plugin-persistedstate'

export default defineNuxtPlugin({
  name: 'pinia-plugin-persistedstate',
  setup(nuxtApp) {
    // @ts-expect-error $pinia é injetado pelo @pinia/nuxt
    nuxtApp.$pinia.use(createPersistedState({
      storage: localStorage,
    }))
  },
})
