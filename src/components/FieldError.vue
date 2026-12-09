<script setup lang="ts">defineProps<{ message?: string | null }>()</script>
<template><small v-if="message" role="alert" class="field-error">{{ message }}</small></template>
