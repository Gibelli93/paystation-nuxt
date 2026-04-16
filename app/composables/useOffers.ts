/**
 * Composable para listar ofertas via Directus API.
 * Endpoint: GET /items/offers
 */
export function useOffers() {
  const { request } = useApi()

  const offers = ref<Offer[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchOffers(params?: OfferFilters) {
    loading.value = true
    error.value = null
    try {
      const response = await request<DirectusListResponse<Offer>>('/items/offers', {
        params: buildQuery(params),
      })
      offers.value = response.data
    }
    catch (e: unknown) {
      const err = e as { data?: { errors?: Array<{ message: string, extensions?: { code?: string } }> }, message?: string }
      const directusError = err?.data?.errors?.[0]
      error.value = directusError
        ? `${directusError.extensions?.code ?? 'ERROR'}: ${directusError.message}`
        : err?.message ?? 'Erro ao buscar ofertas'
    }
    finally {
      loading.value = false
    }
  }

  function buildQuery(params?: OfferFilters) {
    const query: Record<string, unknown> = {
      sort: ['title'],
      limit: 100,
      fields: ['id', 'title', 'offer_id', 'price', 'status', 'creditcard', 'boleto', 'pix', 'installments', 'offer_type', 'date_created'],
    }

    if (params?.status) query['filter[status][_eq]'] = params.status
    if (params?.search) query.search = params.search

    return query
  }

  return { offers, loading, error, fetchOffers }
}

// Types

export interface Offer {
  id: string
  title: string
  offer_id: string
  price: string
  status: string
  creditcard: boolean
  boleto: boolean
  pix: boolean
  installments: number
  offer_type: string
  date_created: string
}

export interface OfferFilters {
  status?: string
  search?: string
}

interface DirectusListResponse<T> {
  data: T[]
  meta?: { total_count: number, filter_count: number }
}
