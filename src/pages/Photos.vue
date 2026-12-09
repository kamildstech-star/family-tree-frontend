<script setup lang="ts">
import { Link, router, usePage } from '@inertiajs/vue3'
import { Camera, Images } from 'lucide-vue-next'
import { ref } from 'vue'
import AppShell from '../layouts/AppShell.vue'
import Button from '../components/Button.vue'
import Pagination from '../components/Pagination.vue'
import PersonSearch from '../components/PersonSearch.vue'
import { memberUrl } from '../lib/presentation'
import type { Paginator, Shared } from '../lib/types'
type Image = {id:string;personId:string;personName?:string;url:string;filename?:string;caption?:string;status?:string}
const props=defineProps<{photos:Paginator<Image>;filters?:{person_id?:string|null}}>()
const page=usePage<Shared>(), person=ref<string|null>(null)
function filter(id:string|null) { router.get('/photos',id?{person_id:id}:{},{preserveScroll:true,preserveState:false}) }
function remove(id:string) { if(window.confirm('Remove this private photo?')) router.delete('/media/'+encodeURIComponent(id),{preserveScroll:true}) }
</script>
<template><AppShell title="Photos">
  <header class="page-heading"><p class="eyebrow">PRIVATE FAMILY MEDIA</p><h1>Photos</h1><p>Manage the private photographs attached to family member profiles.</p></header>
  <section class="panel"><div class="panel-body stack">
    <div class="photos-toolbar"><PersonSearch v-model="person" label="Filter by Family Member" @picked="filter($event?.id || null)"/><Button v-if="filters?.person_id" variant="outline" @click="filter(null)">Show All Photos</Button></div>
    <div v-if="photos?.data.length" class="gallery-grid"><article v-for="item in photos.data" :key="item.id" class="photo-card">
      <img :src="item.url" :alt="item.caption || 'Private family photo'" loading="lazy">
      <p>{{ item.caption || item.filename || 'Family photo' }}</p>
      <div class="row-actions"><Link :href="memberUrl(item.personId)" class="button button-outline">{{ item.personName || 'View Profile' }}</Link><Button v-if="page.props.capabilities?.canEdit" variant="ghost" @click="remove(item.id)">Remove Photo</Button></div>
    </article></div>
    <div v-else class="empty-state"><Images :size="29"/><h3>No photos to show</h3><p>{{ filters?.person_id ? 'No private photos are attached to this profile.' : 'Upload a photo from a member profile to show it here.' }}</p><Link href="/members" class="button button-outline"><Camera :size="16"/> Go to Members</Link></div>
    <Pagination v-if="photos" :items="photos"/>
  </div></section>
</AppShell></template>
