import type { MaybeRefOrGetter } from 'vue'

/**
 * Composable para buscar uma única transação com eventos expandidos.
 * Endpoint: GET /items/transactions/:id?fields=*,event.*
 */
export function useTransaction(id: MaybeRefOrGetter<string>) {
  const { request } = useApi()

  const transaction = ref<TransactionDetail | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchTransaction() {
    loading.value = true
    error.value = null
    try {
      const response = await request<{ data: TransactionDetail }>(
        `/items/transactions/${toValue(id)}`,
        { params: { fields: ['*', 'event.*'] } },
      )
      transaction.value = response.data
    }
    catch (e: unknown) {
      const err = e as { data?: { errors?: Array<{ message: string, extensions?: { code?: string } }> }, message?: string }
      const directusError = err?.data?.errors?.[0]
      error.value = directusError
        ? `${directusError.extensions?.code ?? 'ERROR'}: ${directusError.message}`
        : err?.message ?? 'Erro ao buscar transação'
    }
    finally {
      loading.value = false
    }
  }

  return { transaction, loading, error, fetchTransaction }
}

// Types

export interface TransactionEvent {
  id: number
  date_created: string
  type: string
  data: Record<string, unknown> | null
}

export interface CustomerAddress {
  street?: string
  number?: string
  neighborhood?: string
  zip_code?: string
  complement?: string
  city?: string
  state?: string
  country?: string
}

export interface CustomerData {
  name?: string
  email?: string
  document?: string
  document_type?: string
  phone?: string
  address?: CustomerAddress
}

export interface TransactionDetail {
  id: string
  amount: number
  status: string
  type: string
  installments: number
  date_created: string
  date_updated: string | null
  paid_at: string | null
  customer_email: string | null
  customer_data: CustomerData | null
  client: string | null
  offer: string | null
  acquirer_name: string | null
  acquirer_id: string | null
  payment_gateway_reference: string | null
  payment_gateway_id: string | null
  meta_data: {
    item?: { id?: string, name?: string, price?: number }
    order_summary?: { subtotal?: number, discount?: number, total?: number, currency?: string }
    payment?: { type?: string, acquirer_name?: string | null }
    client_data?: { name?: string }
    [key: string]: unknown
  } | null
  event: TransactionEvent[]
}
