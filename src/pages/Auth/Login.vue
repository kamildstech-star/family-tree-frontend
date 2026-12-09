<script setup lang="ts">
import { Head, Link, useForm, usePage } from '@inertiajs/vue3'
import { ArrowRight, Network, ShieldCheck } from 'lucide-vue-next'
import Button from '../../components/Button.vue'
import FieldError from '../../components/FieldError.vue'
import type { Shared } from '../../lib/types'
const page = usePage<Shared>()
const form = useForm({email:'',password:'',remember:false})
function submit() { form.post('/login', { onFinish: () => form.reset('password') }) }
</script>
<template>
  <Head title="Sign in"/>
  <main class="auth-shell">
    <section class="auth-art" aria-label="About Family Tree">
      <div class="auth-brand"><span class="brand-mark"><Network :size="26"/></span><span>Family Tree</span></div>
      <svg viewBox="0 0 540 400" fill="none" class="auth-lines" role="presentation">
        <path d="M270 85V150M117 224V191Q117 150 158 150H382Q423 150 423 191V224M270 150V224M117 262V310M270 262V310M423 262V310" stroke="currentColor" stroke-width="2"/>
        <g stroke="currentColor" stroke-width="2"><rect x="220" y="30" width="100" height="55" rx="9"/><rect x="72" y="224" width="90" height="42" rx="8"/><rect x="225" y="224" width="90" height="42" rx="8"/><rect x="378" y="224" width="90" height="42" rx="8"/><rect x="87" y="313" width="60" height="30" rx="6"/><rect x="240" y="313" width="60" height="30" rx="6"/><rect x="393" y="313" width="60" height="30" rx="6"/></g>
        <circle cx="270" cy="150" r="5" fill="currentColor"/>
      </svg>
      <div class="auth-quote"><p class="eyebrow">THE PRIVATE FAMILY ARCHIVE</p><p>Every branch, one story.</p><span>Discover the people and connections that make up your family.</span></div>
    </section>
    <section class="auth-form-wrap">
      <div class="auth-form">
        <div class="auth-lock"><ShieldCheck :size="24"/></div><p class="eyebrow">FAMILY WORKSPACE</p>
        <h1>Sign in</h1><p class="muted">Use the account provided by your family administrator.</p>
        <p v-if="page.props.flash?.success" class="notice notice-success mt-4" role="status">{{ page.props.flash.success }}</p>
        <form class="stack" @submit.prevent="submit">
          <label class="field">Email address<input v-model="form.email" type="email" required autocomplete="username"><FieldError :message="form.errors.email"/></label>
          <label class="field">Password<input v-model="form.password" type="password" required autocomplete="current-password"><FieldError :message="form.errors.password"/></label>
          <label class="check"><input v-model="form.remember" type="checkbox"> Keep me signed in on this device</label>
          <Button type="submit" class="auth-submit" :disabled="form.processing">{{ form.processing ? 'Signing in…' : 'Sign in' }} <ArrowRight :size="18"/></Button>
        </form>
        <Link href="/forgot-password" class="back-link mt-3">Forgot Password?</Link>
        <div class="auth-help"><ShieldCheck :size="17"/> Account access is managed by your family administrator.</div>
      </div>
    </section>
  </main>
</template>
