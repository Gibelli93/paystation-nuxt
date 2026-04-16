<template>
  <span :class="['inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', config.class]">
    {{ config.label }}
  </span>
</template>

<script setup lang="ts">
type ClientStatus = 'published' | 'draft' | 'archived'

const props = defineProps<{ status: ClientStatus | string }>()

const statusMap: Record<ClientStatus, { label: string, class: string }> = {
  published: { label: 'Publicado', class: 'bg-green-100 text-green-700' },
  draft: { label: 'Rascunho', class: 'bg-yellow-100 text-yellow-700' },
  archived: { label: 'Arquivado', class: 'bg-gray-100 text-gray-600' },
}

const config = computed(() => statusMap[props.status as ClientStatus] ?? { label: props.status, class: 'bg-gray-100 text-gray-600' })
</script>
