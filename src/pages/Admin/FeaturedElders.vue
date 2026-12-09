<script setup lang="ts">
import { Link, useForm } from '@inertiajs/vue3'
import { ref } from 'vue'
import { ChevronDown, ChevronUp, Star } from 'lucide-vue-next'
import AppShell from '../../layouts/AppShell.vue'
import Avatar from '../../components/Avatar.vue'
import Button from '../../components/Button.vue'
import FieldError from '../../components/FieldError.vue'
import PersonSearch from '../../components/PersonSearch.vue'
import { treeUrl } from '../../lib/presentation'
import type { Elder } from '../../lib/types'
const props = defineProps<{elders:Elder[];maxDepth:number}>()
const editing = ref(false)
const selected = ref('')
const ordering=useForm({ids:[] as string[]})
const form = useForm({person_id:null as string|null,title:'',sort_order:0,is_enabled:true,default_depth:3})
function clear() { form.reset();form.clearErrors();selected.value='';editing.value=false }
function edit(elder:Elder) {
  form.clearErrors()
  form.person_id=elder.person.id;form.title=elder.title || '';form.sort_order=elder.sortOrder ?? 0
  form.is_enabled=elder.isEnabled ?? true;form.default_depth=elder.defaultDepth ?? 3
  selected.value=elder.person.fullName;editing.value=true
  document.getElementById('feature-editor')?.scrollIntoView({block:'center'})
}
function submit() { form.post('/admin/featured-elders',{preserveScroll:true,onSuccess:clear}) }
function move(index:number,offset:number){
  const ids=props.elders.map(entry=>entry.id).filter((id):id is string=>Boolean(id))
  const next=index+offset
  if(next<0 || next>=ids.length || ids.length>200 || ordering.processing || !ids[index] || !ids[next]) return
  ;[ids[index],ids[next]]=[ids[next]!,ids[index]!]
  ordering.ids=ids
  ordering.post('/admin/featured-elders/reorder',{preserveScroll:true})
}
</script>
<template>
  <AppShell title="Featured Elders">
    <header class="page-heading"><p class="eyebrow">DIRECTORY MANAGEMENT</p><h1>Featured Elders</h1><p>Show selected family members as starting points in the directory. Their profiles are not duplicated.</p></header>
    <div class="admin-layout">
      <section class="panel"><div class="panel-body stack"><h2>Directory Entries</h2>
        <div v-if="!elders?.length" class="empty-state"><Star :size="25"/><h3>No elders featured</h3><p>Select a family member to create the first entry.</p></div>
        <FieldError :message="ordering.errors.ids"/><article v-for="(elder,index) in elders" :key="elder.person.id" class="admin-record">
          <Avatar :person="elder.person"/><div class="grow min-w-0"><strong>{{ elder.person.fullName }}</strong><p class="hint">{{ elder.title || 'Family branch' }} · {{ elder.isEnabled ? 'Visible' : 'Hidden' }} · Order {{ elder.sortOrder ?? 0 }}</p></div>
          <div v-if="elders.length > 1 && elders.length <= 200" class="row-actions" aria-label="Directory order"><button class="icon-button" type="button" :aria-label="'Move ' + elder.person.fullName + ' up'" :disabled="index === 0 || ordering.processing" @click="move(index,-1)"><ChevronUp :size="18"/></button><button class="icon-button" type="button" :aria-label="'Move ' + elder.person.fullName + ' down'" :disabled="index === elders.length-1 || ordering.processing" @click="move(index,1)"><ChevronDown :size="18"/></button></div>
          <Button variant="outline" :aria-label="'Edit ' + elder.person.fullName" @click="edit(elder)">Edit</Button><Link :href="treeUrl(elder.person.id)" class="button button-ghost">View Tree</Link>
        </article>
      </div></section>
      <section id="feature-editor" class="panel"><div class="panel-body"><h2>{{ editing ? 'Edit Directory Entry' : 'Feature an Elder' }}</h2><form class="stack mt-4" @submit.prevent="submit">
        <p v-if="editing"><strong>{{ selected }}</strong></p><PersonSearch v-else v-model="form.person_id"/><FieldError :message="form.errors.person_id"/>
        <label class="field">Branch Title<input v-model="form.title" maxlength="150" placeholder="Optional"><FieldError :message="form.errors.title"/></label>
        <div class="content-grid"><label class="field">Display Order<input v-model.number="form.sort_order" type="number" min="0" max="999999" required><FieldError :message="form.errors.sort_order"/></label><label class="field">Default Depth<input v-model.number="form.default_depth" type="number" min="1" :max="maxDepth || 8" required><FieldError :message="form.errors.default_depth"/></label></div>
        <label class="check"><input v-model="form.is_enabled" type="checkbox"> Show in Family Directory</label><FieldError :message="Object.values(form.errors)[0]"/>
        <div class="row-actions"><Button type="submit" :disabled="!form.person_id || form.processing">{{ editing ? 'Save Changes' : 'Feature Elder' }}</Button><Button v-if="editing" variant="outline" @click="clear">Cancel</Button></div>
      </form></div></section>
    </div>
  </AppShell>
</template>
