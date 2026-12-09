<script setup lang="ts">
import { useForm } from '@inertiajs/vue3'
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'
import { computed, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'
import type { LifeDate, Person } from '../lib/types'
import { emptyDate, memberUrl } from '../lib/presentation'
import { parentEditPayload } from '../lib/member-profile'
import Button from './Button.vue'
import DateFields from './DateFields.vue'
import FieldError from './FieldError.vue'
import PersonSearch from './PersonSearch.vue'
interface ParentLink { id:string;lockVersion:number;role:'father'|'mother';person:Person;lineageKind?:string;sourceNote?:string|null }
interface PartnerLink { id:string;lockVersion:number;status?:string;person:Person;notes?:string|null;startDate?:LifeDate|null;endDate?:LifeDate|null }
const props=defineProps<{person:Person; parentLink?:ParentLink; partnerLink?:PartnerLink; profileIsChild?:boolean;reviewUrl?:string}>()
const open=ref(false), replacement=ref<string|null>(null)
const parent=useForm({parent_id:'',parent_role:'father',lineage_kind:'unspecified',source_note:'',lock_version:0})
const partner=useForm({status:'unknown',notes:'',start_date:emptyDate(),end_date:emptyDate(),lock_version:0})
const opened = ref<{ id: string; kind: 'parent' | 'partner' } | null>(null)
const activeForm = computed(() => opened.value?.kind === 'parent' ? parent : partner)
const conflict = computed(() => activeForm.value.errors.lock_version)
const hasVersion = computed(() => Number.isSafeInteger(activeForm.value.lock_version) && activeForm.value.lock_version > 0)
const error = computed(() => Object.values(activeForm.value.errors)[0])
function init(){
  replacement.value=null
  opened.value=null
  if(props.parentLink){
    opened.value={id:props.parentLink.id,kind:'parent'}
    parent.lock_version=props.parentLink.lockVersion
    parent.parent_id=props.profileIsChild ? props.parentLink.person.id : props.person.id
    parent.parent_role=props.parentLink.role;parent.lineage_kind=props.parentLink.lineageKind || 'unspecified';parent.source_note=props.parentLink.sourceNote || ''
  }
  if(props.partnerLink){
    opened.value={id:props.partnerLink.id,kind:'partner'}
    partner.lock_version=props.partnerLink.lockVersion
    partner.status=props.partnerLink.status || 'unknown';partner.notes=props.partnerLink.notes || ''
    partner.start_date={...(props.partnerLink.startDate || emptyDate())};partner.end_date={...(props.partnerLink.endDate || emptyDate())}
  }
  parent.clearErrors();partner.clearErrors()
  parent.defaults();partner.defaults()
}
watch(open, value => { if (value) init() }, { flush:'sync' })
function submit(){
  const draft=opened.value
  if(!draft || conflict.value || activeForm.value.processing || !hasVersion.value) return
  const options={preserveScroll:true,preserveState:true,onSuccess:()=>{open.value=false}}
  if(draft.kind==='parent'){
    parent.transform(data=>parentEditPayload(data,replacement.value))
      .patch('/relationships/parents/'+encodeURIComponent(draft.id),options)
  } else {
    partner.patch('/partnerships/'+encodeURIComponent(draft.id),options)
  }
}
</script>
<template><DialogRoot v-model:open="open"><DialogTrigger as-child><Button variant="ghost" :aria-label="'Edit link to ' + (parentLink?.person.fullName || partnerLink?.person.fullName || 'relative')">Edit Link</Button></DialogTrigger><DialogPortal><DialogOverlay class="modal-overlay"/><DialogContent class="modal-card" @pointer-down-outside="(activeForm.isDirty || replacement !== null || activeForm.processing) && $event.preventDefault()">
  <div class="modal-head"><div><DialogTitle>{{ parentLink ? 'Edit Parent Link' : 'Edit Partnership' }}</DialogTitle><DialogDescription class="muted">{{ partnerLink ? 'Update details about this partnership. Child parentage is unchanged.' : 'Review the recorded role and context. A replacement retains both existing profiles.' }}</DialogDescription></div><button type="button" class="icon-button" aria-label="Close dialog" @click="open=false"><X :size="18"/></button></div>
  <form class="stack" @submit.prevent="submit">
    <div v-if="conflict" class="notice notice-warning" role="alert"><div><strong>{{ conflict }}</strong><p>Your draft is still here. <a :href="reviewUrl || memberUrl(person.id)" target="_blank" rel="noopener noreferrer" class="underline">Open the latest profile in a new tab</a> to review the relationship before applying your changes again.</p></div></div>
    <template v-if="parentLink">
      <p><strong>{{ profileIsChild ? parentLink.person.fullName : person.fullName }}</strong> is recorded as the {{ parentLink.role }} of <strong>{{ profileIsChild ? person.fullName : parentLink.person.fullName }}</strong>.</p>
      <PersonSearch v-if="profileIsChild" v-model="replacement" label="Replace Parent (optional)" :exclude="[person.id,parentLink.person.id]"/>
      <label class="field">Parent Role<select v-model="parent.parent_role"><option value="father">Father</option><option value="mother">Mother</option></select></label>
      <label class="field">Lineage Type<select v-model="parent.lineage_kind"><option value="unspecified">Unspecified</option><option value="biological">Biological</option><option value="adoptive">Adoptive</option></select></label>
      <label class="field">Source Note<textarea v-model="parent.source_note" maxlength="500" rows="2" placeholder="Optional"/></label>
    </template>
    <template v-else-if="partnerLink">
      <p><strong>{{ person.fullName }}</strong> and <strong>{{ partnerLink.person.fullName }}</strong></p>
      <label class="field">Partnership Status<select v-model="partner.status"><option value="unknown">Unknown</option><option value="married">Married</option><option value="partners">Partners</option><option value="separated">Separated</option><option value="divorced">Divorced</option><option value="widowed">Widowed</option></select></label>
      <div class="content-grid"><DateFields v-model="partner.start_date" label="Start Date"/><DateFields v-model="partner.end_date" label="End Date"/></div>
      <label class="field">Notes<textarea v-model="partner.notes" maxlength="5000" rows="3" placeholder="Optional"/></label>
    </template>
    <FieldError v-if="!conflict" :message="error || (!hasVersion ? 'Reload this profile before editing this relationship.' : undefined)"/>
    <div class="row-actions"><Button type="submit" :disabled="Boolean(conflict) || activeForm.processing || !hasVersion">Save Link</Button><Button variant="outline" @click="open=false">Cancel</Button></div>
  </form>
</DialogContent></DialogPortal></DialogRoot></template>
