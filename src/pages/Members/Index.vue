<script setup lang="ts">
import { Link, router, usePage } from '@inertiajs/vue3'
import { ChevronLeft, ChevronRight, Plus, Search, Users } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import Avatar from '../../components/Avatar.vue'
import Button from '../../components/Button.vue'
import AppShell from '../../layouts/AppShell.vue'
import { lifeDates, memberUrl } from '../../lib/presentation'
import type { Paginator, Person, Shared } from '../../lib/types'
const props = defineProps<{members:Paginator<Person>; filters?:{q?:string;archived?:boolean};}>()
const page = usePage<Shared>()
const query = ref(props.filters?.q || '')
const archived = ref(Boolean(props.filters?.archived))
watch(() => props.filters, filter => { query.value = filter?.q || ''; archived.value = Boolean(filter?.archived) })
const count = computed(() => props.members?.total ?? props.members?.data.length ?? 0)
function search() { router.get('/members', { ...(query.value.trim()?{q:query.value.trim()}:{}), ...(archived.value?{archived:1}:{}) }, { preserveState:true, preserveScroll:true }) }
</script>
<template>
  <AppShell title="Members">
    <header class="page-heading with-actions"><div><p class="eyebrow">PEOPLE & PROFILES</p><h1>Members</h1><p>Find a family member or add their profile to the archive.</p></div><Link v-if="page.props.capabilities?.canEdit" href="/members/create" class="button button-primary"><Plus :size="18"/> Add Member</Link></header>
    <section class="panel">
      <div class="panel-body"><form class="members-search" role="search" @submit.prevent="search">
        <label class="search-field"><Search :size="18"/><span class="sr-only">Search members</span><input v-model="query" type="search" placeholder="Search by name"></label>
        <Button type="submit" variant="outline">Search</Button>
        <label v-if="page.props.capabilities?.canAdmin" class="check"><input v-model="archived" type="checkbox" @change="search"> Archived members</label>
      </form><p class="hint mt-3">{{ count }} {{ count === 1 ? 'record' : 'records' }}</p></div>
      <template v-if="members?.data.length">
      <div class="table-wrap members-desktop">
        <table><thead><tr><th scope="col">Name</th><th scope="col">Life dates</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>
          <tr v-for="person in members.data" :key="person.id">
            <td><Link :href="memberUrl(person.id)" class="table-name"><Avatar :person="person" size="small"/><span>{{ person.fullName }}</span></Link></td>
            <td>{{ lifeDates(person) || '—' }}</td><td><span class="tag capitalize">{{ person.archived ? 'Archived' : person.lifeStatus }}</span></td>
            <td><Link :href="memberUrl(person.id)" class="button button-ghost">View Profile<span class="sr-only"> for {{ person.fullName }}</span></Link></td>
          </tr>
        </tbody></table>
      </div>
      <ul class="members-mobile" aria-label="Family members">
        <li v-for="person in members.data" :key="person.id">
          <Link :href="memberUrl(person.id)" class="members-mobile-link" :aria-label="'View profile for ' + person.fullName">
            <Avatar :person="person" size="small"/>
            <span class="members-mobile-details">
              <strong>{{ person.fullName }}</strong>
              <small class="hint">{{ lifeDates(person) || 'Dates not recorded' }}</small>
              <span class="tag capitalize">{{ person.archived ? 'Archived' : person.lifeStatus }}</span>
            </span>
            <ChevronRight :size="18" aria-hidden="true"/>
          </Link>
        </li>
      </ul>
      </template>
      <div v-else class="empty-state mx-4 mb-4"><Users :size="27"/><h3>No members found</h3><p>{{ query ? 'Try a different name.' : 'Members will appear here once their profiles are added.' }}</p></div>
      <div v-if="(members?.last_page || 1) > 1" class="pagination"><Link v-if="members.prev_page_url" :href="members.prev_page_url" class="button button-outline"><ChevronLeft :size="16"/> Previous</Link><span>Page {{ members.current_page }} of {{ members.last_page }}</span><Link v-if="members.next_page_url" :href="members.next_page_url" class="button button-outline">Next <ChevronRight :size="16"/></Link></div>
    </section>
  </AppShell>
</template>
