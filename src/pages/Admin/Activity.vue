<script setup lang="ts">
import { router, usePage } from '@inertiajs/vue3'
import { computed, ref, watch } from 'vue'
import { Archive } from 'lucide-vue-next'
import AppShell from '../../layouts/AppShell.vue'
import Button from '../../components/Button.vue'
import Pagination from '../../components/Pagination.vue'
import { eventName, timeLabel, type AuditEvent } from '../../lib/activity'
import type { Paginator, Shared } from '../../lib/types'
const props=defineProps<{events:Paginator<AuditEvent>;filters?:{event_type?:string};eventTypes?:string[]}>()
const page=usePage<Shared>()
const filter=ref(props.filters?.event_type || '')
const zone=computed(()=>page.props.family?.displayTimezone || 'UTC')
watch(()=>props.filters?.event_type, value=>filter.value=value || '')
function search(){router.get('/admin/activity',filter.value?{event_type:filter.value}:{},{preserveState:true,preserveScroll:true})}
</script>
<template><AppShell title="Activity Log"><header class="page-heading"><p class="eyebrow">FAMILY ADMINISTRATION</p><h1>Activity Log</h1><p>Review changes to family profiles, connections, and access.</p></header>
  <section class="panel"><div class="panel-body"><form class="members-search items-end" @submit.prevent="search"><label class="field">Event Type<select v-model="filter"><option value="">All Events</option><option v-for="type in eventTypes" :key="type" :value="type">{{ eventName(type) }}</option></select></label><Button type="submit" variant="outline">Filter</Button></form><p class="hint mt-2">Times displayed in {{ zone }}.</p></div>
    <div v-if="events.data.length" class="table-wrap"><table><thead><tr><th scope="col">Event</th><th scope="col">Recorded By</th><th scope="col">Time</th><th scope="col">Target</th></tr></thead><tbody><tr v-for="event in events.data" :key="event.id"><td>{{ eventName(event.eventType) }}</td><td>{{ event.actorName || 'System' }}</td><td><time :datetime="event.createdAt">{{ timeLabel(event.createdAt,zone) }}</time></td><td>{{ eventName(event.targetType) }}</td></tr></tbody></table></div>
    <div v-else class="empty-state mx-4 mb-4"><Archive :size="25"/><h3>No matching activity</h3><p>Recorded changes will appear here.</p></div><Pagination :items="events"/>
  </section></AppShell></template>
