<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Archive } from 'lucide-vue-next'
import { initials } from '../lib/presentation'
import type { Person } from '../lib/types'
const props = withDefaults(defineProps<{ person: Pick<Person,'fullName'|'photoUrl'|'archived'>; size?: 'small'|'regular'|'large' }>(), {size:'regular'})
const failed = ref(false)
watch(() => props.person.photoUrl, () => failed.value = false)
const showPhoto = computed(() => Boolean(props.person.photoUrl && !failed.value && !props.person.archived))
</script>
<template><span class="avatar" :class="'avatar-' + size" aria-hidden="true">
  <img v-if="showPhoto" :src="person.photoUrl || ''" alt="" loading="lazy" @error="failed = true">
  <Archive v-else-if="person.archived" :size="18"/>
  <span v-else>{{ initials(person.fullName) }}</span>
</span></template>
