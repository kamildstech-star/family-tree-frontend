<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3'
import { computed, ref, watch } from 'vue'
import { Archive, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, CircleUserRound, Images, LayoutDashboard, LogOut, Menu, Network, Settings, Shield, Users, X } from 'lucide-vue-next'
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'
import type { Shared } from '../lib/types'
import { initials } from '../lib/presentation'
const props = defineProps<{ title: string }>()
const page = usePage<Shared>()
const open = ref(false)
const collapsed = ref(false)
watch(() => page.url, () => open.value = false)
const nav = computed(() => ([
  { href:'/directory', label:'Family Directory', icon:BookOpen },
  { href:'/dashboard', label:'Dashboard', icon:LayoutDashboard },
  { href:'/members', label:'Members', icon:Users },
  { href:'/photos', label:'Photos', icon:Images },
  ...(page.props.capabilities?.canAdmin ? [
    { href:'/admin/featured-elders', label:'Featured Elders', icon:Network },
    { href:'/admin/users', label:'Users & Permissions', icon:Shield },
    { href:'/admin/activity', label:'Activity Log', icon:Archive },
    { href:'/admin/settings', label:'Family Settings', icon:Settings },
  ] : []),
]))
function current(href: string) {
  const path = page.url.split('?')[0] ?? ''
  return path === href || path.startsWith(href + '/') || (href === '/directory' && path.startsWith('/tree/'))
}
</script>
<template>
  <Head :title="props.title"/>
  <a class="skip-link" href="#main-content">Skip to content</a>
  <div class="shell" :class="{ 'shell-collapsed': collapsed }">
    <aside class="sidebar" aria-label="Desktop navigation">
      <Link href="/directory" class="brand" title="Family Tree"><span class="brand-mark"><Network :size="24"/></span><span class="sidebar-label"><strong>{{ page.props.family?.displayName || page.props.familyName || 'Family Tree' }}</strong><small>PRIVATE FAMILY ARCHIVE</small></span></Link>
      <p class="nav-section sidebar-label">WORKSPACE</p>
      <nav aria-label="Main">
        <Link v-for="item in nav" :key="item.href" :href="item.href" :aria-current="current(item.href) ? 'page' : undefined" :title="item.label"><component :is="item.icon" :size="19" aria-hidden="true"/><span class="sidebar-label">{{ item.label }}</span></Link>
      </nav>
      <div class="sidebar-bottom">
        <div class="account" v-if="page.props.auth?.user"><span class="account-avatar">{{ initials(page.props.auth.user.name) }}</span><div class="sidebar-label"><strong>{{ page.props.auth.user.name }}</strong><small>{{ page.props.auth.user.role }}</small></div></div>
        <Link aria-label="Sign out" title="Sign out" class="logout" href="/logout" method="post" as="button"><LogOut :size="18"/><span class="sidebar-label">Sign out</span></Link>
      </div>
    </aside>
    <div class="shell-main">
      <header class="topbar">
        <button class="icon-button desktop-toggle" type="button" :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'" :aria-expanded="!collapsed" @click="collapsed = !collapsed"><ChevronRight v-if="collapsed" :size="19"/><ChevronLeft v-else :size="19"/></button>
        <DialogRoot v-model:open="open">
          <DialogTrigger as-child><button class="icon-button mobile-toggle" type="button" aria-label="Open navigation"><Menu :size="22"/></button></DialogTrigger>
          <DialogPortal>
            <DialogOverlay class="drawer-overlay"/>
            <DialogContent class="mobile-drawer">
              <DialogTitle class="sr-only">Navigation</DialogTitle><DialogDescription class="sr-only">Go to another page in the family archive.</DialogDescription>
              <div class="drawer-heading"><Link href="/directory" class="brand" @click="open = false"><span class="brand-mark"><Network :size="22"/></span><strong>{{ page.props.family?.displayName || page.props.familyName || 'Family Tree' }}</strong></Link><button class="icon-button" type="button" aria-label="Close navigation" @click="open = false"><X :size="20"/></button></div>
              <nav aria-label="Main"><Link v-for="item in nav" :key="item.href" :href="item.href" :aria-current="current(item.href) ? 'page' : undefined" @click="open = false"><component :is="item.icon" :size="19" aria-hidden="true"/>{{ item.label }}</Link></nav>
              <Link class="logout" href="/logout" method="post" as="button"><LogOut :size="18"/>Sign out</Link>
            </DialogContent>
          </DialogPortal>
        </DialogRoot>
        <span class="crumb"><span>Workspace</span><ChevronRight :size="14"/><strong>{{ title }}</strong></span>
        <span v-if="page.props.auth?.user" class="top-account" :title="page.props.auth.user.name"><CircleUserRound :size="17"/><span>{{ page.props.auth.user.name }}</span></span>
      </header>
      <main id="main-content" class="page-container" tabindex="-1">
        <div v-if="page.props.flash?.success" class="notice notice-success" role="status"><CheckCircle2 :size="19"/>{{ page.props.flash.success }}</div>
        <div v-if="page.props.flash?.error" class="notice notice-error" role="alert">{{ page.props.flash.error }}</div>
        <slot/>
      </main>
    </div>
  </div>
</template>
