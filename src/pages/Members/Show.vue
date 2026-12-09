<script setup lang="ts">
import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { Archive, ArrowLeft, ArrowUpRight, Network, Pencil, RotateCcw, UserRoundPlus, X } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'
import AppShell from '../../layouts/AppShell.vue'
import Avatar from '../../components/Avatar.vue'
import Button from '../../components/Button.vue'
import FieldError from '../../components/FieldError.vue'
import PhotoUpload from '../../components/PhotoUpload.vue'
import RelativeDialog, { type RelativeKind } from '../../components/RelativeDialog.vue'
import RelationshipEdit from '../../components/RelationshipEdit.vue'
import { formatDate, lifeDates, memberUrl, treeUrl } from '../../lib/presentation'
import type { LifeDate, Person, Shared } from '../../lib/types'
type Relative = {id:string;role:'father'|'mother';lineageKind?:string;sourceNote?:string|null;person:Person}
type Partner = {id:string;status?:string;notes?:string|null;startDate?:LifeDate|null;endDate?:LifeDate|null;person:Person}
type Photo = {id:string;url:string;filename?:string;caption?:string}
const props = defineProps<{person:Person;parents:Relative[];children:Relative[];partners:Partner[];photos:Photo[]}>()
const page = usePage<Shared>()
const canEdit = computed(() => !!page.props.capabilities?.canEdit && !props.person.archived)
const relatives: RelativeKind[] = ['father','mother','grandfather','child','spouse','sibling']
const groups = computed(() => ([
  { label:'Parents', items:(props.parents || []).map(x=>({ ...x, subtitle:x.role, parentLink:x, partnerLink:undefined, profileIsChild:true, unlinkUrl:'/relationships/parents/'+encodeURIComponent(x.id) })) },
  { label:'Children', items:(props.children || []).map(x=>({ ...x, subtitle:'Child', parentLink:x, partnerLink:undefined, profileIsChild:false, unlinkUrl:'/relationships/parents/'+encodeURIComponent(x.id) })) },
  { label:'Partners', items:(props.partners || []).map(x=>({ ...x, subtitle:x.status || 'Partner', parentLink:undefined, partnerLink:x, profileIsChild:false, unlinkUrl:'/partnerships/'+encodeURIComponent(x.id) })) },
]))
const photo = useForm({photo_id:null as string|null})
const arch = useForm({reason:'',lock_version:props.person.lockVersion})
const archiveOpen = ref(false)
const photoBusy = ref(false)
const linkBusy = ref(false)
function attach() { photo.post(memberUrl(props.person.id)+'/photos',{preserveScroll:true,onSuccess:()=>photo.reset()}) }
function makeProfile(id:string) { router.patch(memberUrl(props.person.id)+'/profile-photo',{photo_id:id},{preserveScroll:true}) }
function unlink(url:string, name:string) {
  if (linkBusy.value || !window.confirm(`Remove the connection to ${name}? Both member profiles will be retained.`)) return
  linkBusy.value = true
  router.delete(url,{preserveScroll:true,onFinish:()=>{linkBusy.value=false}})
}
function removePhoto(id:string) {
  if (window.confirm('Remove this private photo from the profile?')) router.delete('/media/'+encodeURIComponent(id),{preserveScroll:true})
}
function archive() {
  arch.lock_version=props.person.lockVersion
  arch.post(memberUrl(props.person.id)+(props.person.archived?'/restore':'/archive'),{preserveScroll:true,onSuccess:()=>{archiveOpen.value=false}})
}
</script>
<template>
  <AppShell title="Member Profile">
    <Link href="/members" class="back-link"><ArrowLeft :size="16"/> Back to Members</Link>
    <section class="panel profile-hero">
      <div class="profile-name"><Avatar :person="person" size="large"/><div><p class="eyebrow">FAMILY MEMBER</p><h1>{{ person.fullName }}</h1><p class="muted">{{ lifeDates(person) }}</p></div></div>
      <div class="row-actions"><Link :href="treeUrl(person.id)" class="button button-outline"><Network :size="17"/> View Family Tree</Link><Link v-if="canEdit" :href="memberUrl(person.id)+'/edit'" class="button button-primary"><Pencil :size="17"/> Edit Profile</Link></div>
    </section>
    <p v-if="person.archived" class="notice notice-warning mt-4" role="status">Archived member. Historical connections are retained.</p>
    <div class="profile-layout">
      <section class="panel">
        <div class="panel-body stack">
          <h2>Profile Details</h2>
          <dl class="detail-grid">
            <div><dt>Life Status</dt><dd class="capitalize">{{ person.lifeStatus }}</dd></div><div><dt>Birth Date</dt><dd>{{ formatDate(person.birth) || 'Unknown' }}</dd></div>
            <div v-if="person.lifeStatus === 'deceased'"><dt>Death Date</dt><dd>{{ formatDate(person.death) || 'Unknown' }}</dd></div>
            <div v-if="person.alternateName"><dt>Alternate Name</dt><dd>{{ person.alternateName }}</dd></div><div v-if="person.birthplace"><dt>Birthplace</dt><dd>{{ person.birthplace }}</dd></div>
          </dl>
          <div v-if="person.biography"><h3>Biography / Notes</h3><p class="profile-notes mt-2">{{ person.biography }}</p></div>
          <div v-if="page.props.capabilities?.canAdmin">
            <DialogRoot v-model:open="archiveOpen"><DialogTrigger as-child><Button variant="ghost"><RotateCcw v-if="person.archived" :size="16"/><Archive v-else :size="16"/> {{ person.archived ? 'Restore Member' : 'Archive Member' }}</Button></DialogTrigger><DialogPortal><DialogOverlay class="modal-overlay"/><DialogContent class="modal-card">
              <div class="modal-head"><div><DialogTitle>{{ person.archived ? 'Restore Member' : 'Archive Member' }}</DialogTitle><DialogDescription class="muted">{{ person.archived ? 'This restores the member profile. A former featured listing stays disabled until enabled separately.' : 'This removes the profile from normal listings, disables its featured directory card, and hides personal details. Existing relationships stay intact and the action can be reversed.' }}</DialogDescription></div><button class="icon-button" type="button" aria-label="Close dialog" @click="archiveOpen=false"><X :size="18"/></button></div>
              <form class="stack" @submit.prevent="archive"><label v-if="!person.archived" class="field">Reason<input v-model="arch.reason" type="text" maxlength="300" required></label><FieldError :message="Object.values(arch.errors)[0]"/><div class="row-actions"><Button type="submit" :variant="person.archived?'default':'destructive'" :disabled="arch.processing">{{ person.archived ? 'Confirm Restore' : 'Confirm Archive' }}</Button><Button variant="outline" @click="archiveOpen=false">Cancel</Button></div></form>
            </DialogContent></DialogPortal></DialogRoot>
          </div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-body stack"><h2>Relationships</h2>
          <div v-if="canEdit" id="relative-actions" class="relative-actions"><p class="row-actions"><UserRoundPlus :size="18"/> <strong>Add Relative</strong></p><div class="row-actions mt-2"><RelativeDialog v-for="kind in relatives" :key="kind" :person="person" :parents="parents || []" :kind="kind"/></div></div>
          <section v-for="group in groups" :key="group.label">
            <h3>{{ group.label }}</h3><p v-if="!group.items.length" class="hint mt-1">None recorded.</p>
            <ul v-else class="relative-list"><li v-for="relative in group.items" :key="relative.id"><Avatar :person="relative.person" size="small"/><span class="grow min-w-0"><Link v-if="!relative.person.archivedPlaceholder" :href="memberUrl(relative.person.id)" class="member-detail-link">{{ relative.person.fullName }} <ArrowUpRight :size="13"/></Link><strong v-else>Archived Member</strong><small class="hint capitalize block">{{ relative.subtitle }}</small></span><RelationshipEdit v-if="canEdit && !relative.person.archived" :person="person" :parent-link="relative.parentLink" :partner-link="relative.partnerLink" :profile-is-child="relative.profileIsChild"/><Button v-if="canEdit && !relative.person.archived" variant="ghost" :disabled="linkBusy" :aria-label="'Unlink ' + relative.person.fullName" @click="unlink(relative.unlinkUrl,relative.person.fullName)">Unlink</Button></li></ul>
          </section>
        </div>
      </section>
    </div>
    <section class="panel mt-4"><div class="panel-body stack"><h2>Private Photos</h2>
      <p v-if="!photos?.length" class="hint">No photos are attached to this profile.</p>
      <div v-else class="gallery-grid"><article v-for="image in photos" :key="image.id" class="photo-card"><img :src="image.url" :alt="image.caption || 'Family member photo'" loading="lazy"><p>{{ image.caption || image.filename || 'Family photo' }}<span v-if="image.id === person.profileMediaId" class="tag ml-1">Profile photo</span></p><div v-if="canEdit" class="row-actions"><Button v-if="image.id !== person.profileMediaId" variant="outline" @click="makeProfile(image.id)">Use as Profile Photo</Button><Button variant="ghost" @click="removePhoto(image.id)">Remove Photo</Button></div></article></div>
      <form v-if="canEdit" class="stack" @submit.prevent="attach"><PhotoUpload :current-url="person.photoUrl" :field-error="photo.errors.photo_id" @ready="photo.photo_id=$event.id" @busy="photoBusy=$event"/><div><Button type="submit" :disabled="!photo.photo_id || photoBusy || photo.processing">{{ photo.processing ? 'Attaching…' : 'Attach Photo' }}</Button></div></form>
    </div></section>
  </AppShell>
</template>
