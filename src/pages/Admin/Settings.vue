<script setup lang="ts">
import { useForm } from '@inertiajs/vue3'
import { computed } from 'vue'
import { Save } from 'lucide-vue-next'
import AppShell from '../../layouts/AppShell.vue'
import Button from '../../components/Button.vue'
import FieldError from '../../components/FieldError.vue'
type Settings={display_name:string;description?:string|null;display_timezone:string;default_tree_depth:number}
const props=defineProps<{settings:Settings;maxDepth:number}>()
const form=useForm({display_name:props.settings.display_name,description:props.settings.description || '',display_timezone:props.settings.display_timezone,default_tree_depth:props.settings.default_tree_depth})
const timezones=computed(()=>[...new Set(['UTC','Asia/Karachi',props.settings.display_timezone,...(typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [])])])
</script>
<template><AppShell title="Family Settings"><header class="page-heading"><p class="eyebrow">FAMILY ADMINISTRATION</p><h1>Family Settings</h1><p>Set the family display name, description, and default tree depth.</p></header>
  <section class="panel form-panel"><form class="panel-body stack" @submit.prevent="form.patch('/admin/settings',{preserveScroll:true})">
    <label class="field">Display Name<input v-model="form.display_name" type="text" maxlength="120" required><FieldError :message="form.errors.display_name"/></label>
    <label class="field">Description<textarea v-model="form.description" maxlength="2000" rows="4" placeholder="Optional description for the directory"/><FieldError :message="form.errors.description"/></label>
    <div class="content-grid"><label class="field">Display Time Zone<select v-model="form.display_timezone"><option v-for="tz in timezones" :key="tz" :value="tz">{{ tz }}</option></select><FieldError :message="form.errors.display_timezone"/></label>
    <label class="field">Default Tree Depth<input v-model.number="form.default_tree_depth" type="number" required min="1" :max="maxDepth || 8"><FieldError :message="form.errors.default_tree_depth"/></label></div>
    <div><Button type="submit" :disabled="form.processing"><Save :size="16"/> Save Settings</Button></div>
  </form></section>
</AppShell></template>
