/**
 * Wrapper sobre $fetch com autenticação automática.
 * Aponta para a Directus API do Paystation.
 *
 * - Injeta Authorization: Bearer <token> quando há token na auth store
 * - Em caso de 401 (token inválido/expirado), faz logout e redireciona pro /login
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
      onResponseError({ response }) {
        if (response.status === 401 && auth.isAuthenticated) {
          auth.logout()
        }
      },
      ...options,
    })
  }

  return { request }
}
