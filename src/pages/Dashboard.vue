<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3'
import { ArrowRight, BookOpen, FileQuestion, Network, Users } from 'lucide-vue-next'
import AppShell from '../layouts/AppShell.vue'
import { eventName, timeLabel, type AuditEvent } from '../lib/activity'
import type { Shared } from '../lib/types'
const page=usePage<Shared>()
defineProps<{ counts?: { members?: number; featuredElders?: number; incompleteProfiles?: number }; totalMembers?: number; featuredCount?: number; incompleteCount?: number; recentActivity?:AuditEvent[] }>()
</script>
<template>
  <AppShell title="Dashboard">
    <header class="page-heading"><p class="eyebrow">FAMILY WORKSPACE</p><h1>Dashboard</h1><p>A quick look at the people and branches in your family archive.</p></header>
    <div class="stats-grid">
      <section class="stat-card"><Users :size="21"/><p>Family members</p><strong>{{ counts?.members ?? totalMembers ?? '—' }}</strong></section>
      <section class="stat-card"><Network :size="21"/><p>Featured elders</p><strong>{{ counts?.featuredElders ?? featuredCount ?? '—' }}</strong></section>
      <section class="stat-card"><FileQuestion :size="21"/><p>Incomplete profiles</p><strong>{{ counts?.incompleteProfiles ?? incompleteCount ?? '—' }}</strong></section>
    </div>
    <section class="panel mt-6"><div class="panel-body"><BookOpen :size="26"/><h2>Explore a branch</h2><p class="muted">Pick a featured elder to open their family tree, or search for a specific person.</p><div class="row-actions mt-4"><Link href="/directory" class="button button-primary">Family Directory <ArrowRight :size="17"/></Link><Link href="/members" class="button button-outline">Members</Link></div></div></section>
    <section v-if="page.props.capabilities?.canAdmin" class="panel mt-4"><div class="panel-body stack"><div class="section-toolbar !mb-0"><h2>Recent Activity</h2><Link href="/admin/activity" class="button button-outline">Activity Log</Link></div><p v-if="!recentActivity?.length" class="hint">New changes will appear here.</p><p v-for="event in recentActivity" :key="event.id" class="admin-record"><strong>{{ eventName(event.eventType) }}</strong><span class="hint">{{ event.actorName || 'System' }} · {{ timeLabel(event.createdAt,page.props.family?.displayTimezone) }}</span></p></div></section>
  </AppShell>
</template>
