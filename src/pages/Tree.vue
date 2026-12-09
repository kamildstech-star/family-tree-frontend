<script setup lang="ts">
import { Link, router, usePage } from '@inertiajs/vue3'
import { Archive, ArrowLeft, ArrowUpRight, Grid3X3, List, Network, Pencil, Plus } from 'lucide-vue-next'
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import AppShell from '../layouts/AppShell.vue'
import Avatar from '../components/Avatar.vue'
import { lifeDates, memberUrl, resolveBranchSelection, treeUrl } from '../lib/presentation'
import type { Branch, Person, Shared } from '../lib/types'
const FamilyChartCanvas = defineAsyncComponent(() => import('../components/FamilyChartCanvas.vue'))
type Mode = 'tree'|'grid'|'list'
const props = defineProps<{branch:Branch;view:Mode;maxDepth:number;includePartners?:boolean}>()
const page = usePage<Shared>()
const selectedId = ref(props.branch.rootPersonId), loading = ref(false), failed = ref(false)
const root = computed(() => props.branch.persons.find(p => p.id === props.branch.rootPersonId))
const people = computed(() => new Map(props.branch.persons.map(person => [person.id,person])))
const selected = computed(() => resolveBranchSelection(props.branch.rootPersonId, selectedId.value, people.value))
const context = computed(() => new Set(props.branch.contextPersonIds))
const ordered = computed(() => [...props.branch.persons].sort((a,b) => {
  if (a.id === props.branch.rootPersonId) return -1
  if (b.id === props.branch.rootPersonId) return 1
  const aContext = Number(context.value.has(a.id)), bContext = Number(context.value.has(b.id))
  return aContext - bContext || a.fullName.localeCompare(b.fullName)
}))
const viewOptions = [{key:'tree',label:'Tree',icon:Network},{key:'grid',label:'Grid',icon:Grid3X3},{key:'list',label:'List',icon:List}] as const
watch(() => props.branch, (branch, previous) => {
  if (branch.rootPersonId !== previous.rootPersonId || !people.value.has(selectedId.value)) {
    selectedId.value = branch.rootPersonId
  }
})
const related = computed(() => {
  const result: {label:string; person:Person}[] = []
  const personId = selected.value?.id
  if (!personId) return result
  for (const edge of props.branch.parentRelationships) {
    if (edge.childId === personId && people.value.has(edge.parentId)) result.push({label:edge.parentRole === 'father'?'Father':'Mother',person:people.value.get(edge.parentId)!})
    if (edge.parentId === personId && people.value.has(edge.childId)) result.push({label:'Child',person:people.value.get(edge.childId)!})
  }
  for (const edge of props.branch.partnerships) {
    if (edge.personAId === personId && people.value.has(edge.personBId)) result.push({label:'Partner',person:people.value.get(edge.personBId)!})
    else if (edge.personBId === personId && people.value.has(edge.personAId)) result.push({label:'Partner',person:people.value.get(edge.personAId)!})
  }
  return result
})
function change(args: Partial<{view:Mode; scope:Branch['scope']; depth:number; include_partners:number}> = {}) {
  failed.value = false
  const settings = {view:props.view,scope:props.branch.scope,depth:props.branch.depth,include_partners:props.includePartners === false ? 0 : 1,...args}
  router.get(treeUrl(props.branch.rootPersonId),settings,{preserveState:true,preserveScroll:true,
    onStart:()=>{loading.value=true},onFinish:()=>{loading.value=false},onError:()=>{failed.value=true},
  })
}
function status(person:Person) {
  return person.archived || person.archivedPlaceholder ? 'Archived Member' : person.id === props.branch.rootPersonId ? 'Branch Root' : context.value.has(person.id) ? 'Context' : 'Branch Member'
}
</script>
<template>
  <AppShell title="Family Workspace">
    <Link href="/directory" class="back-link"><ArrowLeft :size="16"/> Back to Directory</Link>
    <header class="page-heading with-actions"><div><p class="eyebrow">FAMILY WORKSPACE</p><h1>{{ root?.fullName || 'Family Branch' }}</h1><p>{{ branch.scope === 'ancestors' ? 'Ancestors' : 'Descendants' }} · {{ branch.depth }} {{ branch.depth === 1 ? 'generation' : 'generations' }} from branch root</p></div><Link v-if="page.props.capabilities?.canEdit" href="/members/create" class="button button-primary"><Plus :size="17"/> Add Member</Link></header>
    <div class="workspace-controls panel">
      <nav class="view-switcher" aria-label="Branch view"><button v-for="option in viewOptions" :key="option.key" type="button" :aria-pressed="view === option.key" @click="change({view:option.key})"><component :is="option.icon" :size="16"/>{{ option.label }}</button></nav>
      <label class="field">Scope<select aria-label="Scope" :value="branch.scope" :disabled="loading" @change="change({scope:($event.target as HTMLSelectElement).value as Branch['scope']})"><option value="descendants">Descendants</option><option value="ancestors">Ancestors</option></select></label>
      <label class="field">Depth<select aria-label="Depth" :value="branch.depth" :disabled="loading" @change="change({depth:Number(($event.target as HTMLSelectElement).value)})"><option v-for="level in maxDepth || 8" :key="level" :value="level">{{ level }} {{ level === 1 ? 'generation' : 'generations' }}</option></select></label>
      <label class="check"><input type="checkbox" :checked="includePartners !== false" :disabled="loading" @change="change({include_partners:($event.target as HTMLInputElement).checked ? 1 : 0})"> Show Partners &amp; Co-parents</label>
    </div>
    <p v-if="loading" class="notice notice-success mt-3" role="status">Loading branch…</p>
    <div v-if="failed" class="notice notice-error mt-3" role="alert">Could not update this branch. <button class="button button-outline" type="button" @click="change()">Retry</button></div>
    <p v-if="branch.limits.truncated" class="notice notice-warning mt-3" role="status">This branch exceeds the display limit. Records shown are a subset; choose a smaller depth or open a nearer relative’s branch.</p>
    <p v-if="root?.archived || root?.archivedPlaceholder" class="notice notice-warning mt-3" role="status"><Archive :size="18"/> Archived branch root. Historical connections are retained.</p>
    <p v-if="branch.counts.returnedBranchPeople === 1" class="hint mt-3">No known {{ branch.scope }} at the selected depth.</p>
    <div class="branch-stats" aria-label="Records shown"><span><strong>{{ branch.counts.returnedBranchPeople }}</strong> Branch Records Shown</span><span><strong>{{ branch.counts.returnedContextPeople }}</strong> Context Records</span><span v-if="branch.counts.returnedArchivedPlaceholders"><strong>{{ branch.counts.returnedArchivedPlaceholders }}</strong> Archived Placeholders</span></div>
    <div class="workspace-layout">
      <div class="min-w-0">
        <Suspense v-if="view === 'tree'"><FamilyChartCanvas :branch="branch" @selected="selectedId=$event" @fallback="change({view:'list'})"/><template #fallback><div class="empty-state" role="status">Loading family chart…</div></template></Suspense>
        <section v-else-if="view === 'grid'" class="person-grid" aria-label="Family Member Grid">
          <article v-for="person in ordered" :key="person.id" class="panel person-card"><div class="panel-body stack"><Avatar :person="person"/><span class="tag self-start">{{ status(person) }}</span><h3>{{ person.fullName }}</h3><p class="hint">{{ lifeDates(person) }}</p><button class="button button-outline" type="button" :aria-pressed="selected?.id === person.id" @click="selectedId=person.id">View Details<span class="sr-only"> for {{ person.fullName }}</span></button></div></article>
        </section>
        <section v-else class="panel" aria-label="Family Member List"><div class="table-wrap"><table><thead><tr><th scope="col">Name</th><th scope="col">Life Dates</th><th scope="col">Branch Role</th></tr></thead><tbody><tr v-for="person in ordered" :key="person.id"><td><button type="button" class="table-name text-left" :aria-pressed="selected?.id === person.id" @click="selectedId=person.id"><Avatar :person="person" size="small"/><span>{{ person.fullName }}</span></button></td><td>{{ lifeDates(person) || '—' }}</td><td>{{ status(person) }}</td></tr></tbody></table></div></section>
      </div>
      <aside v-if="selected" class="panel workspace-person" aria-label="Selected Person Details">
        <div class="panel-body stack"><p class="eyebrow">SELECTED PERSON</p><Avatar :person="selected" size="large"/><div><h2>{{ selected.fullName }}</h2><p class="hint mt-1">{{ lifeDates(selected) }}</p></div><span class="tag justify-self-start">{{ status(selected) }}</span>
          <div v-if="!selected.archivedPlaceholder && !selected.archived" class="row-actions"><Link :href="memberUrl(selected.id)" class="button button-primary">View Profile <ArrowUpRight :size="15"/></Link><Link v-if="page.props.capabilities?.canEdit" :href="memberUrl(selected.id)+'/edit'" class="button button-outline"><Pencil :size="15"/> Edit Profile</Link><Link v-if="page.props.capabilities?.canEdit" :href="memberUrl(selected.id)+'#relative-actions'" class="button button-ghost"><Plus :size="15"/> Add Relative</Link></div>
          <div v-if="branch.expansion?.some(hint => hint.personId === selected?.id && hint.hasMore)" class="stack"><p class="hint">More relatives exist beyond this view.</p><button v-if="branch.depth < maxDepth" type="button" class="button button-outline" @click="change({depth:branch.depth+1})">Expand One Generation</button><Link v-else-if="selected.id !== branch.rootPersonId" :href="treeUrl(selected.id)+'?scope='+branch.scope" class="button button-outline">Open This Branch</Link></div>
          <div><h3>Connections in this view</h3><p v-if="!related.length" class="hint mt-1">None in the returned branch.</p><ul v-else class="workspace-connections"><li v-for="relative in related" :key="relative.label+relative.person.id"><button type="button" @click="selectedId=relative.person.id"><small>{{ relative.label }}</small><strong>{{ relative.person.fullName }}</strong></button></li></ul></div>
        </div>
      </aside>
    </div>
  </AppShell>
</template>
