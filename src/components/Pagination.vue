<script setup lang="ts">
import { Link } from '@inertiajs/vue3'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import type { Paginator } from '../lib/types'
defineProps<{items:Paginator<unknown>}>()
</script>
<template><nav v-if="(items.last_page || 1) > 1" class="pagination" aria-label="Pages"><Link v-if="items.prev_page_url" :href="items.prev_page_url" class="button button-outline"><ChevronLeft :size="16"/> Previous</Link><span>Page {{ items.current_page }} of {{ items.last_page }}</span><Link v-if="items.next_page_url" :href="items.next_page_url" class="button button-outline">Next <ChevronRight :size="16"/></Link></nav></template>
