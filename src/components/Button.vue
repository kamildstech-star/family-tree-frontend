<script setup lang="ts">
import { Primitive } from 'reka-ui'
import { cva } from 'class-variance-authority'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { computed } from 'vue'
const props = withDefaults(defineProps<{ variant?: 'default'|'outline'|'ghost'|'destructive'; as?: string; asChild?: boolean; class?: ClassValue; type?: 'button'|'submit'|'reset' }>(), { variant:'default', as:'button', type:'button' })
const styles = cva('button', { variants: { variant: { default: 'button-primary', outline: 'button-outline', ghost: 'button-ghost', destructive: 'button-danger' } } })
const classes = computed(() => twMerge(clsx(styles({variant:props.variant}), props.class)))
</script>
<template><Primitive :as="as" :as-child="asChild" :type="as === 'button' && !asChild ? type : undefined" :class="classes"><slot/></Primitive></template>
