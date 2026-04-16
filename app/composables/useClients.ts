/**
 * Composable para listar clientes (merchants) via Directus API.
 * Endpoint: GET /items/clients
 */
export function useClients() {
  const { request } = useApi()

  const clients = ref<Client[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchClients(params?: ClientFilters) {
    loading.value = true
    error.value = null
    try {
      const response = await request<DirectusListResponse<Client>>('/items/clients', {
        params: buildQuery(params),
      })
      clients.value = response.data
    }
    catch (e: unknown) {
      const err = e as { data?: { errors?: Array<{ message: string, extensions?: { code?: string } }> }, message?: string }
      const directusError = err?.data?.errors?.[0]
      error.value = directusError
        ? `${directusError.extensions?.code ?? 'ERROR'}: ${directusError.message}`
        : err?.message ?? 'Erro ao buscar clientes'
    }
    finally {
      loading.value = false
    }
  }

  function buildQuery(params?: ClientFilters) {
    const query: Record<string, unknown> = {
      sort: ['name'],
      limit: 100,
      fields: ['id', 'name', 'client_token', 'status', 'cnpj', 'integration_type', 'date_created'],
    }

    if (params?.status) query['filter[status][_eq]'] = params.status
    if (params?.search) query.search = params.search

    return query
  }

  return { clients, loading, error, fetchClients }
}

// Types

export interface Client {
  id: string
  name: string
  client_token: string
  status: string
  cnpj: string | null
  integration_type: string | null
  date_created: string
}

export interface ClientFilters {
  status?: string
  search?: string
}

interface DirectusListResponse<T> {
  data: T[]
  meta?: { total_count: number, filter_count: number }
}
