/**
 * Wrapper sobre $fetch com autenticação automática.
 * Aponta para a Directus API do Paystation.
 */
export function useApi() {
  const config = useRuntimeConfig()
  const auth = useAuthStore()

  function request<T>(path: string, options?: Parameters<typeof $fetch>[1]) {
    return $fetch<T>(path, {
      baseURL: config.public.apiBase,
      headers: {
        ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
        ...options?.headers,
      },
      ...options,
    })
  }

  return { request }
}
