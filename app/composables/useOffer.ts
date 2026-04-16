import type { MaybeRefOrGetter } from 'vue'

/**
 * Composable para buscar uma única oferta com detalhes completos.
 * Endpoint: GET /items/offers/:id
 */
export function useOffer(id: MaybeRefOrGetter<string>) {
  const { request } = useApi()

  const offer = ref<OfferDetail | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchOffer() {
    loading.value = true
    error.value = null
    try {
      const response = await request<{ data: OfferDetail }>(
        `/items/offers/${toValue(id)}`,
        { params: { fields: ['*', 'transaction.id'] } },
      )
      offer.value = response.data
    }
    catch (e: unknown) {
      const err = e as { data?: { errors?: Array<{ message: string, extensions?: { code?: string } }> }, message?: string }
      const directusError = err?.data?.errors?.[0]
      error.value = directusError
        ? `${directusError.extensions?.code ?? 'ERROR'}: ${directusError.message}`
        : err?.message ?? 'Erro ao buscar oferta'
    }
    finally {
      loading.value = false
    }
  }

  return { offer, loading, error, fetchOffer }
}

// Types

export interface OfferDetail {
  id: string
  title: string
  description: string | null
  offer_id: string
  offer_type: string
  status: string
  price: string
  installments: number
  non_interest_installments: number
  interest_rate: string | null
  client_id: string | null
  // Métodos de pagamento
  creditcard: boolean
  boleto: boolean
  pix: boolean
  // Descontos
  creditcard_discount_type: string | null
  creditcard_discount: string | null
  boleto_discount_type: string | null
  boleto_discount: string | null
  pix_discount_type: string | null
  pix_discount: string | null
  // Instruções
  creditcard_instructions: string | null
  boleto_instructions: string | null
  pix_instructions: string | null
  // Subscription
  subscription: boolean
  subscription_installments: number | null
  subscription_non_interest_installments: number | null
  subscription_interest_rate: string | null
  subscription_instructions: string | null
  subscription_discount_type: string | null
  subscription_discount: string | null
  subscription_cycles: number | null
  // Config
  show_offer: boolean | null
  max_installment_first: boolean | null
  offer_url: string | null
  payment_success_redirect_url: string | null
  nfse_product_code: string | null
  split_rule_id: string | null
  metadata: Record<string, unknown> | null
  date_created: string
  date_updated: string | null
  // Relações (IDs apenas)
  transaction: Array<{ id: string }>
}
