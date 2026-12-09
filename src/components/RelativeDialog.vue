<script setup lang="ts">
import { useForm } from '@inertiajs/vue3'
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'
import { computed, ref, watch } from 'vue'
import { Plus, X } from 'lucide-vue-next'
import type { Person } from '../lib/types'
import { memberUrl } from '../lib/presentation'
import Button from './Button.vue'
import FieldError from './FieldError.vue'
import PersonSearch from './PersonSearch.vue'
export type RelativeKind = 'father'|'mother'|'grandfather'|'child'|'spouse'|'sibling'
type Parent = { role:'father'|'mother'; person:Person }
const props = defineProps<{person:Person; parents:Parent[]; kind:RelativeKind}>()
const open = ref(false)
const existing = ref(false)
const chosen = ref<Person|null>(null)
const labels: Record<RelativeKind,string> = {father:'Add Father',mother:'Add Mother',grandfather:'Add Grandfather',child:'Add Child',spouse:'Add Spouse',sibling:'Add Sibling'}
const form = useForm({
  kind:props.kind, existing_person_id:null as string|null, person:{full_name:'',life_status:'unknown'},
  lineage_side:'father' as 'father'|'mother', parent_role:(props.person.gender === 'male' ? 'father' : props.person.gender === 'female' ? 'mother' : '') as 'father'|'mother'|'',
  shared_parent_ids:[] as string[], unlinked:false, other_parent_id:null as string|null,
})
const intermediary = computed(() => props.parents.find(parent => parent.role === form.lineage_side)?.person)
const pendingMissing = computed(() => props.kind === 'grandfather' && !intermediary.value)
const noShared = computed(() => props.kind === 'sibling' && !props.parents.length)
const eligible = computed(() => (!existing.value ? Boolean(form.person.full_name.trim()) : Boolean(form.existing_person_id))
  && !pendingMissing.value && (!noShared.value || (!existing.value && form.unlinked))
  && (props.kind !== 'sibling' || noShared.value || form.shared_parent_ids.length > 0)
  && (props.kind !== 'child' || Boolean(form.parent_role)))
const displayName = computed(() => existing.value ? chosen.value?.fullName : form.person.full_name.trim())
const sentence = computed(() => {
  if (pendingMissing.value || !displayName.value) return ''
  if (noShared.value) return `${displayName.value} will be saved as a separate profile without a sibling link.`
  if (props.kind === 'grandfather') return `${displayName.value} will be linked as the father of ${intermediary.value?.fullName}.`
  return `${displayName.value} will be linked as ${props.person.fullName}’s ${props.kind}.`
})
const error = computed(() => Object.values(form.errors)[0])
watch(open, value => {
  if (!value || form.processing) return
  form.reset(); form.clearErrors(); existing.value=false; chosen.value=null
  if (props.kind === 'sibling') form.shared_parent_ids = props.parents.map(parent => parent.person.id)
})
watch(existing, () => { form.clearErrors(); form.existing_person_id = null; chosen.value = null })
function submit() {
  if (!eligible.value || form.processing) return
  form.transform(data => ({
    kind:data.kind, ...(existing.value ? {existing_person_id:data.existing_person_id} : {person:data.person}),
    ...(props.kind === 'grandfather' ? {lineage_side:data.lineage_side} : {}),
    ...(props.kind === 'child' ? {parent_role:data.parent_role,other_parent_id:data.other_parent_id} : {}),
    ...(props.kind === 'sibling' ? {shared_parent_ids:data.shared_parent_ids,unlinked:data.unlinked} : {}),
  })).post(memberUrl(props.person.id)+'/relatives',{ preserveScroll:true, onSuccess:()=>{open.value=false} })
}
</script>
<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger as-child><Button variant="outline"><Plus :size="16"/> {{ labels[kind] }}</Button></DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="modal-overlay"/>
      <DialogContent class="modal-card" @escape-key-down="form.processing && $event.preventDefault()" @pointer-down-outside="form.processing && $event.preventDefault()">
        <div class="modal-head"><div><DialogTitle>{{ labels[kind] }}</DialogTitle><DialogDescription class="muted">Manage the family connections for {{ person.fullName }}.</DialogDescription></div><button type="button" class="icon-button" aria-label="Close dialog" :disabled="form.processing" @click="open=false"><X :size="20"/></button></div>
        <form class="stack" @submit.prevent="submit">
          <fieldset v-if="kind === 'grandfather'" class="radio-panel"><legend>Which side of the family?</legend><label class="check"><input v-model="form.lineage_side" type="radio" value="father"> Father's Father</label><label class="check"><input v-model="form.lineage_side" type="radio" value="mother"> Mother's Father</label></fieldset>
          <div v-if="pendingMissing" class="notice notice-warning" role="status">Add the {{ form.lineage_side }} first to connect this grandfather. If only the grandfather is known, use Add Member to save an unlinked profile.</div>
          <p v-else-if="intermediary && kind === 'grandfather'" class="hint">Intermediary parent: <strong>{{ intermediary.fullName }}</strong></p>
          <template v-if="!pendingMissing">
            <fieldset v-if="!noShared" class="radio-panel"><legend>Choose how to add the relative</legend><label class="check"><input :checked="!existing" type="radio" name="relative-method" @change="existing=false"> Create New Person</label><label class="check"><input :checked="existing" type="radio" name="relative-method" @change="existing=true"> Link Existing Person</label></fieldset>
            <PersonSearch v-if="existing" v-model="form.existing_person_id" :exclude="[person.id]" @picked="chosen=$event"/>
            <label v-else class="field">Relative's Full Name<input v-model="form.person.full_name" type="text" maxlength="200" required autocomplete="off"></label>
            <template v-if="kind === 'child'">
              <label class="field">Parent role for {{ person.fullName }}<select v-model="form.parent_role" required><option value="">Choose a role</option><option value="father">Father</option><option value="mother">Mother</option></select></label>
              <PersonSearch v-model="form.other_parent_id" label="Other Parent (optional)" :exclude="[person.id,form.existing_person_id || '']"/><p class="hint">Leave blank if the other parent is unknown.</p>
            </template>
            <fieldset v-if="kind === 'sibling' && parents.length" class="radio-panel"><legend>Shared parents</legend><label v-for="parent in parents" :key="parent.person.id" class="check"><input v-model="form.shared_parent_ids" type="checkbox" :value="parent.person.id"> {{ parent.person.fullName }}</label></fieldset>
            <label v-else-if="noShared" class="check"><input v-model="form.unlinked" type="checkbox"> Save as an unlinked profile. A shared parent is not yet known.</label>
            <p v-if="sentence" class="notice notice-success">{{ sentence }}</p>
          </template>
          <FieldError :message="error"/>
          <div class="row-actions"><Button type="submit" :disabled="!eligible || form.processing">{{ form.processing ? 'Saving…' : noShared ? 'Save Unlinked Profile' : 'Save Relationship' }}</Button><Button variant="outline" :disabled="form.processing" @click="open=false">Cancel</Button></div>
        </form>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
