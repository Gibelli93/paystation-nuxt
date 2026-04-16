/**
 * Composable para buscar e gerenciar transações via Directus API.
 * Endpoint: GET /items/transactions
 */
export function useTransactions() {
  const { request } = useApi()

  const transactions = ref<Transaction[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchTransactions(params?: TransactionFilters) {
    loading.value = true
    error.value = null
    try {
      const response = await request<DirectusListResponse<Transaction>>('/items/transactions', {
        params: buildQuery(params),
      })
      transactions.value = response.data
    }
    catch (e: unknown) {
      const err = e as { data?: { errors?: Array<{ message: string, extensions?: { code?: string } }> }, message?: string }
      const directusError = err?.data?.errors?.[0]
      if (directusError) {
        error.value = `${directusError.extensions?.code ?? 'ERROR'}: ${directusError.message}`
      }
      else {
        error.value = err?.message ?? 'Erro ao buscar transações'
      }
    }
    finally {
      loading.value = false
    }
  }

  function buildQuery(params?: TransactionFilters) {
    const query: Record<string, unknown> = {
      sort: ['-date_created'],
      limit: 50,
      fields: ['id', 'amount', 'status', 'type', 'date_created', 'customer_email', 'customer_data'],
    }

    if (params?.status) query['filter[status][_eq]'] = params.status
    if (params?.search) query.search = params.search

    return query
  }

  return { transactions, loading, error, fetchTransactions }
}

// Types
export interface Transaction {
  id: string
  amount: number
  status: string
  /** Tipo do pagamento: 'pix', 'card', 'boleto', etc. */
  type: string
  date_created: string
  customer_email: string | null
  customer_data: {
    name?: string
    email?: string
    document?: string
    phone?: string
  } | null
}

export interface TransactionFilters {
  status?: string
  search?: string
}

interface DirectusListResponse<T> {
  data: T[]
  meta?: { total_count: number; filter_count: number }
}
