<script setup lang="ts">
import { router, useForm } from '@inertiajs/vue3'
import { computed, ref, watch } from 'vue'
import { Shield, Search, X } from 'lucide-vue-next'
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'
import AppShell from '../../layouts/AppShell.vue'
import Button from '../../components/Button.vue'
import FieldError from '../../components/FieldError.vue'
import Pagination from '../../components/Pagination.vue'
import type { AuthUser, Paginator } from '../../lib/types'
interface User extends AuthUser {isActive:boolean}
const props=defineProps<{users:Paginator<User>;filters?:{q?:string}}>()
const q=ref(props.filters?.q || '')
watch(()=>props.filters?.q, value=>q.value=value || '')
const create=useForm({name:'',email:'',role:'viewer' as User['role'],password:'',password_confirmation:''})
const current=ref<User|null>(null)
const update=useForm({role:'viewer' as User['role'],is_active:true})
const open=computed({get:()=>Boolean(current.value),set:(value:boolean)=>{if(!value)current.value=null}})
function edit(user:User) { update.clearErrors();update.role=user.role;update.is_active=user.isActive;current.value=user }
function save() { if(current.value) update.patch('/admin/users/'+encodeURIComponent(current.value.id),{preserveScroll:true,onSuccess:()=>current.value=null}) }
function search() { router.get('/admin/users',q.value.trim()?{q:q.value.trim()}:{},{preserveState:true,preserveScroll:true}) }
</script>
<template><AppShell title="Users & Permissions">
  <header class="page-heading"><p class="eyebrow">PRIVATE ACCESS</p><h1>Users &amp; Permissions</h1><p>Accounts control sign-in. They are separate from profiles in the family tree.</p></header>
  <div class="admin-layout"><section class="panel"><div class="panel-body stack"><h2>Family Accounts</h2><form class="members-search" role="search" @submit.prevent="search"><label class="search-field"><Search :size="16"/><span class="sr-only">Search users</span><input v-model="q" type="search" placeholder="Search name or email"></label><Button type="submit" variant="outline">Search</Button></form>
  <article v-for="user in users.data" :key="user.id" class="admin-record"><Shield :size="19"/><div class="grow min-w-0"><strong>{{ user.name }}</strong><p class="hint break-all">{{ user.email }}</p><span class="tag capitalize">{{ user.role }} · {{ user.isActive ? 'Active' : 'Inactive' }}</span></div><Button variant="outline" :aria-label="'Manage ' + user.name" @click="edit(user)">Manage</Button></article>
  <div v-if="!users.data.length" class="empty-state"><Shield :size="24"/><h3>No accounts found</h3></div><Pagination :items="users"/></div></section>
  <section class="panel"><div class="panel-body stack"><h2>Create Account</h2><p class="hint">This creates access without sending an invitation. Share the initial password through a secure channel, not email or chat.</p>
  <form class="stack" @submit.prevent="create.post('/admin/users',{preserveScroll:true,onSuccess:()=>create.reset(),onFinish:()=>create.reset('password','password_confirmation')})">
    <label class="field">Account Name<input v-model="create.name" type="text" maxlength="200" required autocomplete="off"><FieldError :message="create.errors.name"/></label>
    <label class="field">Email Address<input v-model="create.email" type="email" maxlength="254" required autocomplete="off"><FieldError :message="create.errors.email"/></label>
    <label class="field">Role<select v-model="create.role"><option value="viewer">Viewer</option><option value="editor">Editor</option><option value="admin">Admin</option></select><FieldError :message="create.errors.role"/></label>
    <label class="field">Initial Password<input v-model="create.password" type="password" minlength="12" required autocomplete="new-password"><span class="hint">At least 12 characters.</span><FieldError :message="create.errors.password"/></label>
    <label class="field">Confirm Password<input v-model="create.password_confirmation" type="password" minlength="12" required autocomplete="new-password"></label><Button type="submit" :disabled="create.processing">Create Account</Button>
  </form></div></section></div>
  <DialogRoot v-model:open="open"><DialogPortal><DialogOverlay class="modal-overlay"/><DialogContent class="modal-card">
    <div class="modal-head"><div><DialogTitle>Manage Account</DialogTitle><DialogDescription class="muted">Permissions for {{ current?.name }}.</DialogDescription></div><button type="button" class="icon-button" aria-label="Close dialog" @click="open=false"><X :size="18"/></button></div>
    <form class="stack" @submit.prevent="save"><label class="field">Role<select v-model="update.role"><option value="viewer">Viewer</option><option value="editor">Editor</option><option value="admin">Admin</option></select></label><label class="check"><input v-model="update.is_active" type="checkbox"> Active account</label><p v-if="!update.is_active" class="notice notice-warning">Deactivation removes access, including any current session.</p><FieldError :message="Object.values(update.errors)[0]"/><div class="row-actions"><Button type="submit" :disabled="update.processing">Save Permissions</Button><Button variant="outline" @click="open=false">Cancel</Button></div></form>
  </DialogContent></DialogPortal></DialogRoot>
</AppShell></template>
