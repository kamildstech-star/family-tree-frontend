<script setup lang="ts">
import { useForm } from '@inertiajs/vue3'
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'
import { ref } from 'vue'
import { X } from 'lucide-vue-next'
import type { LifeDate, Person } from '../lib/types'
import { emptyDate } from '../lib/presentation'
import Button from './Button.vue'
import DateFields from './DateFields.vue'
import FieldError from './FieldError.vue'
import PersonSearch from './PersonSearch.vue'
interface ParentLink { id:string;role:'father'|'mother';person:Person;lineageKind?:string;sourceNote?:string|null }
interface PartnerLink { id:string;status?:string;person:Person;notes?:string|null;startDate?:LifeDate|null;endDate?:LifeDate|null }
const props=defineProps<{person:Person; parentLink?:ParentLink; partnerLink?:PartnerLink; profileIsChild?:boolean}>()
const open=ref(false), replacement=ref<string|null>(null)
const parent=useForm({parent_id:'',parent_role:'father',lineage_kind:'unspecified',source_note:''})
const partner=useForm({status:'unknown',notes:'',start_date:emptyDate(),end_date:emptyDate()})
function init(){
  replacement.value=null
  if(props.parentLink){
    parent.parent_id=props.profileIsChild ? props.parentLink.person.id : props.person.id
    parent.parent_role=props.parentLink.role;parent.lineage_kind=props.parentLink.lineageKind || 'unspecified';parent.source_note=props.parentLink.sourceNote || ''
  }
  if(props.partnerLink){
    partner.status=props.partnerLink.status || 'unknown';partner.notes=props.partnerLink.notes || ''
    partner.start_date={...(props.partnerLink.startDate || emptyDate())};partner.end_date={...(props.partnerLink.endDate || emptyDate())}
  }
  parent.clearErrors();partner.clearErrors()
}
function submit(){
  const options={preserveScroll:true,onSuccess:()=>{open.value=false}}
  if(props.parentLink){
    if(replacement.value)parent.parent_id=replacement.value
    parent.patch('/relationships/parents/'+encodeURIComponent(props.parentLink.id),options)
  } else if(props.partnerLink){
    partner.patch('/partnerships/'+encodeURIComponent(props.partnerLink.id),options)
  }
}
</script>
<template><DialogRoot v-model:open="open"><DialogTrigger as-child><Button variant="ghost" @click="init">Edit Link</Button></DialogTrigger><DialogPortal><DialogOverlay class="modal-overlay"/><DialogContent class="modal-card">
  <div class="modal-head"><div><DialogTitle>{{ parentLink ? 'Edit Parent Link' : 'Edit Partnership' }}</DialogTitle><DialogDescription class="muted">{{ partnerLink ? 'Update details about this partnership. Child parentage is unchanged.' : 'Review the recorded role and context. A replacement retains both existing profiles.' }}</DialogDescription></div><button type="button" class="icon-button" aria-label="Close dialog" @click="open=false"><X :size="18"/></button></div>
  <form class="stack" @submit.prevent="submit">
    <template v-if="parentLink">
      <p><strong>{{ profileIsChild ? parentLink.person.fullName : person.fullName }}</strong> is recorded as the {{ parentLink.role }} of <strong>{{ profileIsChild ? person.fullName : parentLink.person.fullName }}</strong>.</p>
      <PersonSearch v-if="profileIsChild" v-model="replacement" label="Replace Parent (optional)" :exclude="[person.id,parentLink.person.id]"/>
      <label class="field">Parent Role<select v-model="parent.parent_role"><option value="father">Father</option><option value="mother">Mother</option></select></label>
      <label class="field">Lineage Type<select v-model="parent.lineage_kind"><option value="unspecified">Unspecified</option><option value="biological">Biological</option><option value="adoptive">Adoptive</option></select></label>
      <label class="field">Source Note<textarea v-model="parent.source_note" maxlength="500" rows="2" placeholder="Optional"/></label><FieldError :message="Object.values(parent.errors)[0]"/>
    </template>
    <template v-else-if="partnerLink">
      <p><strong>{{ person.fullName }}</strong> and <strong>{{ partnerLink.person.fullName }}</strong></p>
      <label class="field">Partnership Status<select v-model="partner.status"><option value="unknown">Unknown</option><option value="married">Married</option><option value="partners">Partners</option><option value="separated">Separated</option><option value="divorced">Divorced</option><option value="widowed">Widowed</option></select></label>
      <div class="content-grid"><DateFields v-model="partner.start_date" label="Start Date"/><DateFields v-model="partner.end_date" label="End Date"/></div>
      <label class="field">Notes<textarea v-model="partner.notes" maxlength="5000" rows="3" placeholder="Optional"/></label><FieldError :message="Object.values(partner.errors)[0]"/>
    </template>
    <div class="row-actions"><Button type="submit" :disabled="parent.processing || partner.processing">Save Link</Button><Button variant="outline" @click="open=false">Cancel</Button></div>
  </form>
</DialogContent></DialogPortal></DialogRoot></template>
