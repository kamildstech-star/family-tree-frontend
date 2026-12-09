<script setup lang="ts">
import { Head, Link, useForm } from '@inertiajs/vue3'
import { ArrowLeft, KeyRound } from 'lucide-vue-next'
import Button from '../../components/Button.vue'
import FieldError from '../../components/FieldError.vue'
const props=defineProps<{token:string;email:string}>()
const form=useForm({token:props.token,email:props.email,password:'',password_confirmation:''})
</script>
<template><Head title="Set a New Password"/><main class="auth-single"><section class="panel panel-body auth-form">
  <div class="auth-lock"><KeyRound :size="22"/></div><h1>Set a New Password</h1><p class="muted">Choose a password of at least 12 characters.</p>
  <form class="stack" @submit.prevent="form.post('/reset-password',{onFinish:()=>form.reset('password','password_confirmation')})">
    <label class="field">Email address<input v-model="form.email" type="email" required autocomplete="username"><FieldError :message="form.errors.email"/></label>
    <label class="field">New Password<input v-model="form.password" type="password" minlength="12" required autocomplete="new-password"><FieldError :message="form.errors.password"/></label>
    <label class="field">Confirm Password<input v-model="form.password_confirmation" type="password" minlength="12" required autocomplete="new-password"></label>
    <FieldError :message="form.errors.token"/><Button type="submit" :disabled="form.processing">Save New Password</Button>
  </form>
  <Link href="/login" class="back-link mt-3"><ArrowLeft :size="16"/> Back to Sign In</Link>
</section></main></template>
