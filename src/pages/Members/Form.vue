<script setup lang="ts">
import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { ArrowLeft, Save } from 'lucide-vue-next'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppShell from '../../layouts/AppShell.vue'
import Button from '../../components/Button.vue'
import FieldError from '../../components/FieldError.vue'
import DateFields from '../../components/DateFields.vue'
import PhotoUpload from '../../components/PhotoUpload.vue'
import { emptyDate, memberUrl } from '../../lib/presentation'
import type { Gender, LifeStatus, Person, Shared } from '../../lib/types'
const props = defineProps<{person:Person|null}>()
const page = usePage<Shared>()
const form = useForm({
  full_name:props.person?.fullName ?? '', alternate_name:props.person?.alternateName ?? '',
  gender:(props.person?.gender === 'unspecified' ? 'unknown' : props.person?.gender || 'unknown') as Gender, life_status:(props.person?.lifeStatus || 'unknown') as LifeStatus,
  birth:{...(props.person?.birth ?? emptyDate())}, death:{...(props.person?.death ?? emptyDate())},
  birthplace:props.person?.birthplace ?? '', biography:props.person?.biography ?? '', photo_id:null as string|null, lock_version:props.person?.lockVersion,
})
const uploading = ref(false), saving = ref(false), successful = ref(false)
const mismatch = () => form.errors.lock_version || error('version')
function error(name: string) { return (form.errors as Record<string,string|undefined>)[name] }
function dateError(prefix:string) { return Object.entries(form.errors).find(([key])=>key === prefix || key.startsWith(prefix + '.'))?.[1] }
function unload(event:BeforeUnloadEvent) { if (form.isDirty && !successful.value) { event.preventDefault(); event.returnValue = '' } }
const stop = router.on('before', () => !form.isDirty || saving.value || successful.value || window.confirm('Leave without saving your changes?'))
onMounted(() => window.addEventListener('beforeunload', unload))
onBeforeUnmount(() => { window.removeEventListener('beforeunload',unload); stop() })
function submit() {
  if (uploading.value || saving.value) return
  saving.value = true
  const options = { preserveScroll:true, onSuccess:()=>{ successful.value = true }, onFinish:()=>{saving.value=false} }
  if (props.person) form.patch(memberUrl(props.person.id), options)
  else form.post('/members',options)
}
</script>
<template>
  <AppShell :title="person ? 'Edit Profile' : 'Add Member'">
    <Link :href="person ? memberUrl(person.id) : '/members'" class="back-link"><ArrowLeft :size="16"/> {{ person ? 'Back to Profile' : 'Back to Members' }}</Link>
    <header class="page-heading"><p class="eyebrow">PEOPLE & PROFILES</p><h1>{{ person ? 'Edit Profile' : 'Add Member' }}</h1><p>Record what you know. Leave dates unknown when you are unsure.</p></header>
    <section class="panel form-panel">
      <form class="panel-body stack" @submit.prevent="submit">
        <div v-if="mismatch()" class="notice notice-warning" role="alert"><div><strong>{{ mismatch() }}</strong><p>Your draft is still here. <a v-if="person" :href="memberUrl(person.id) + '/edit'" target="_blank" rel="noopener noreferrer" class="underline">Open the latest profile in a new tab</a> to compare it before retrying.</p></div></div>
        <div v-else-if="Object.keys(form.errors).length" class="notice notice-error" role="alert">Check the highlighted information before saving.</div>
        <label class="field">Full Name<input v-model="form.full_name" type="text" required maxlength="200" autocomplete="off"><FieldError :message="form.errors.full_name"/></label>
        <div class="content-grid">
          <label class="field">Alternate Name <span class="hint">Optional</span><input v-model="form.alternate_name" type="text" maxlength="200" autocomplete="off"><FieldError :message="form.errors.alternate_name"/></label>
          <label class="field">Birthplace <span class="hint">Optional</span><input v-model="form.birthplace" type="text" maxlength="200" autocomplete="off"><FieldError :message="form.errors.birthplace"/></label>
        </div>
        <div class="content-grid">
          <label class="field">Gender<select v-model="form.gender"><option value="unknown">Unknown / unspecified</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select><FieldError :message="form.errors.gender"/></label>
          <label class="field">Life Status<select v-model="form.life_status"><option value="unknown">Unknown</option><option value="living">Living</option><option value="deceased">Deceased</option></select><FieldError :message="form.errors.life_status"/></label>
        </div>
        <div class="content-grid"><DateFields v-model="form.birth" label="Birth Date" :error="dateError('birth')"/><DateFields v-if="form.life_status === 'deceased' || form.death.precision !== 'unknown'" v-model="form.death" label="Death Date" :error="dateError('death')"/></div>
        <label class="field">Biography / Notes <span class="hint">Optional</span><textarea v-model="form.biography" maxlength="5000" rows="4" placeholder="Share a short note about this person."/><FieldError :message="form.errors.biography"/></label>
        <PhotoUpload :current-url="person?.photoUrl" :field-error="form.errors.photo_id" @ready="form.photo_id = $event.id" @busy="uploading = $event"/>
        <div class="row-actions"><Button type="submit" :disabled="form.processing || uploading"><Save :size="17"/> {{ form.processing ? 'Saving…' : person ? 'Save Changes' : 'Save Member' }}</Button><Link :href="person ? memberUrl(person.id) : '/members'" class="button button-outline">Cancel</Link></div>
      </form>
    </section>
  </AppShell>
</template>
