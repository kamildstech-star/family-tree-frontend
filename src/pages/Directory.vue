<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3'
import { ArrowUpRight, Network, Search, Users } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import AppShell from '../layouts/AppShell.vue'
import Avatar from '../components/Avatar.vue'
import { lifeDates, treeUrl } from '../lib/presentation'
import type { Elder, Shared } from '../lib/types'
const props = defineProps<{ elders?: Elder[]; featuredElders?: Elder[]; family?: { displayName?: string; description?: string } }>()
const page=usePage<Shared>()
const query = ref('')
const elders = computed(() => (props.elders || props.featuredElders || []).filter(elder => `${elder.person.fullName} ${elder.title || ''}`.toLowerCase().includes(query.value.trim().toLowerCase())))
const defaultDepth = (elder: Elder) => elder.defaultDepth ? `?depth=${elder.defaultDepth}` : ''
</script>
<template>
  <AppShell title="Family Directory">
    <section class="directory-hero">
      <div class="hero-copy"><p class="eyebrow"><Network :size="16"/> THE FAMILY ARCHIVE</p><h1>Family Directory</h1><p>{{ family?.description || page.props.family?.description || 'Explore the family one branch at a time. Select a featured elder to see their descendants and connections.' }}</p></div>
      <svg viewBox="0 0 300 160" class="hero-lines" fill="none" role="presentation">
        <path d="M150 26V68M50 119V96Q50 68 78 68H222Q250 68 250 96V119M150 68V119" stroke="currentColor" stroke-width="1.5"/>
        <g stroke="currentColor" stroke-width="1.5"><rect x="121" y="6" width="58" height="24" rx="5"/><rect x="24" y="117" width="52" height="26" rx="5"/><rect x="124" y="117" width="52" height="26" rx="5"/><rect x="224" y="117" width="52" height="26" rx="5"/></g>
      </svg>
    </section>
    <section aria-labelledby="featured-heading">
      <div class="section-toolbar"><div><p class="eyebrow">START HERE</p><h2 id="featured-heading">Featured Elders</h2></div><label class="search-field"><Search :size="18"/><span class="sr-only">Search featured elders</span><input v-model="query" type="search" placeholder="Search featured elders"></label></div>
      <div v-if="elders.length" class="person-grid">
        <article v-for="elder in elders" :key="elder.person.id" class="elder-card">
          <div class="elder-top"><Avatar :person="elder.person" size="large"/><span class="tag"><Network :size="13"/> Featured elder</span></div>
          <p class="elder-title">{{ elder.title || 'Family branch' }}</p>
          <h3>{{ elder.person.fullName }}</h3><p class="muted">{{ lifeDates(elder.person) }}</p>
          <Link :href="treeUrl(elder.person.id) + defaultDepth(elder)" class="elder-link">View Family Tree <ArrowUpRight :size="18"/></Link>
        </article>
      </div>
      <div v-else class="empty-state"><Users :size="30" aria-hidden="true"/><h3>{{ query ? 'No matching elders' : 'No elders are featured yet' }}</h3><p>{{ query ? 'Try a different name or branch title.' : 'Once an elder is featured, their branch will appear here.' }}</p><Link v-if="!query" href="/members" class="button button-outline">Go to Members</Link></div>
    </section>
  </AppShell>
</template>
