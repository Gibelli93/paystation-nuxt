import type { MaybeRefOrGetter } from 'vue'

/**
 * Composable para buscar um único cliente com detalhes completos.
 * Endpoint: GET /items/clients/:id
 */
export function useClient(id: MaybeRefOrGetter<string>) {
  const { request } = useApi()

  const client = ref<ClientDetail | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchClient() {
    loading.value = true
    error.value = null
    try {
      const response = await request<{ data: ClientDetail }>(
        `/items/clients/${toValue(id)}`,
        {
          params: {
            fields: [
              '*',
              // Contadores via agregação na relação O2M não são simples no Directus
              // Aqui trazemos só o ID das collections relacionadas para poder contar
              'transaction.id',
              'offers.id',
            ],
          },
        },
      )
      client.value = response.data
    }
    catch (e: unknown) {
      const err = e as { data?: { errors?: Array<{ message: string, extensions?: { code?: string } }> }, message?: string }
      const directusError = err?.data?.errors?.[0]
      error.value = directusError
        ? `${directusError.extensions?.code ?? 'ERROR'}: ${directusError.message}`
        : err?.message ?? 'Erro ao buscar cliente'
    }
    finally {
      loading.value = false
    }
  }

  return { client, loading, error, fetchClient }
}

// Types

export interface ClientDetail {
  id: string
  status: string
  name: string
  client_token: string
  webhook_token: string | null
  integration_type: string | null
  webhook_notification_url: string | null
  webhook_offer_url: string | null
  logo: string | null
  favicon: string | null
  primary_color: string | null
  secondary_color: string | null
  cnpj: string | null
  email: string | null
  number: string | null
  address: string | null
  show_terms: boolean | null
  show_header: boolean | null
  emit_nfse: boolean | null
  boleto_expiration_days: number | null
  pix_expiration_minutes: number | null
  date_created: string
  date_updated: string | null
  transaction: Array<{ id: string }>
  offers: Array<{ id: string }>
}
