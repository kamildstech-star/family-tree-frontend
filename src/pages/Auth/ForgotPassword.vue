<script setup lang="ts">
import { Head, Link, useForm, usePage } from '@inertiajs/vue3'
import { ArrowLeft, KeyRound } from 'lucide-vue-next'
import Button from '../../components/Button.vue'
import FieldError from '../../components/FieldError.vue'
import type { Shared } from '../../lib/types'
const form=useForm({email:''}), page=usePage<Shared>()
</script>
<template><Head title="Reset Password"/><main class="auth-single"><section class="panel panel-body auth-form">
  <div class="auth-lock"><KeyRound :size="22"/></div><h1>Reset Password</h1><p class="muted">Enter the email address on your family account. If you cannot receive email, ask your family administrator for help.</p>
  <p v-if="page.props.flash?.success" class="notice notice-success mt-4" role="status">{{ page.props.flash.success }}</p>
  <form class="stack" @submit.prevent="form.post('/forgot-password')"><label class="field">Email address<input v-model="form.email" type="email" required autocomplete="username"><FieldError :message="form.errors.email"/></label><Button type="submit" :disabled="form.processing">Send Reset Link</Button></form>
  <Link href="/login" class="back-link mt-3"><ArrowLeft :size="16"/> Back to Sign In</Link>
</section></main></template>
