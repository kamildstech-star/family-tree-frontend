<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import { Camera, LoaderCircle } from 'lucide-vue-next'
import FieldError from './FieldError.vue'
import { requestJson } from '../lib/http'
const props = withDefaults(defineProps<{ label?:string; currentUrl?:string|null; fieldError?:string }>(), {label:'Profile Photo'})
const emit = defineEmits<{ ready:[{id:string;url:string}]; busy:[boolean] }>()
const status = ref('')
const error = ref('')
const pending = ref(false)
const url = ref('')
let active: AbortController | undefined
onBeforeUnmount(() => active?.abort())
async function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (file.size > 10 * 1024 * 1024) { error.value = 'Choose a photo no larger than 10 MB.'; input.value = ''; return }
  active?.abort()
  const upload = new AbortController()
  active = upload
  const body = new FormData()
  body.append('photo', file)
  pending.value = true
  status.value = ''
  error.value = ''
  emit('busy', true)
  try {
    const staged = await requestJson<{id:string;url:string}>('/uploads/photos', { method:'POST', body, signal:upload.signal })
    if (upload.signal.aborted) return
    url.value = staged.url
    status.value = 'Photo ready. Save to attach it to the profile.'
    emit('ready', staged)
  } catch (e) {
    if (!upload.signal.aborted) error.value = e instanceof Error ? e.message : 'The photo could not be uploaded. The existing photo was not changed.'
  } finally {
    if (active === upload) { pending.value = false; emit('busy',false); input.value = '' }
  }
}
</script>
<template>
  <div class="photo-upload">
    <div class="photo-preview" aria-hidden="true"><img v-if="url || props.currentUrl" :src="url || props.currentUrl || ''" alt=""><Camera v-else :size="21"/></div>
    <div>
      <label class="field">{{ props.label }}<input type="file" accept="image/jpeg,image/png,image/webp" :disabled="pending" @change="upload"><span class="hint">Private JPEG, PNG or WebP. Up to 10 MB.</span></label>
      <p v-if="pending" class="row-actions muted" role="status"><LoaderCircle :size="16" class="animate-spin"/> Uploading photo…</p>
      <p v-else-if="status" role="status" class="upload-ready">{{ status }}</p>
      <FieldError :message="error || props.fieldError"/>
    </div>
  </div>
</template>
