<template>
  <span :class="['inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', config.class]">
    {{ config.label }}
  </span>
</template>

<script setup lang="ts">
type TransactionStatus = 'paid' | 'pending' | 'refused' | 'failed' | 'refunded' | 'chargedback' | 'waiting_refund' | 'overpaid' | 'created'

const props = defineProps<{ status: TransactionStatus }>()

const statusMap: Record<TransactionStatus, { label: string; class: string }> = {
  paid:           { label: 'Pago',          class: 'bg-green-100 text-green-700' },
  pending:        { label: 'Pendente',       class: 'bg-yellow-100 text-yellow-700' },
  refused:        { label: 'Recusado',       class: 'bg-red-100 text-red-700' },
  failed:         { label: 'Falhou',         class: 'bg-red-100 text-red-700' },
  refunded:       { label: 'Estornado',      class: 'bg-gray-100 text-gray-600' },
  chargedback:    { label: 'Chargeback',     class: 'bg-orange-100 text-orange-700' },
  waiting_refund: { label: 'Aguard. estorno',class: 'bg-blue-100 text-blue-700' },
  overpaid:       { label: 'Sobrepago',      class: 'bg-purple-100 text-purple-700' },
  created:        { label: 'Criado',         class: 'bg-gray-100 text-gray-600' },
}

const config = computed(() => statusMap[props.status] ?? { label: props.status, class: 'bg-gray-100 text-gray-600' })
</script>
