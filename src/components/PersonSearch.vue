<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue'
import type { Person } from '../lib/types'
import { lifeDates } from '../lib/presentation'
import { requestJson } from '../lib/http'
import { Check, Search, X } from 'lucide-vue-next'
const model = defineModel<string | null>({required:true})
const props = withDefaults(defineProps<{label?:string; exclude?:string[]; allowEmpty?:boolean}>(),{label:'Search for a Family Member',exclude:()=>[]})
const emit = defineEmits<{ picked:[Person | null] }>()
const q = ref('')
const options = ref<Person[]>([])
const selected = ref<Person|null>(null)
const open = ref(false), pending = ref(false), error = ref(''), active = ref(-1)
const base = useId()
const filtered = computed(() => options.value.filter(person => !props.exclude.includes(person.id)))
let timer: ReturnType<typeof setTimeout> | undefined, request: AbortController | undefined
watch(q, (input) => {
  clearTimeout(timer); request?.abort(); options.value = []; active.value = -1; error.value = ''; pending.value = false
  if (input.trim().length < 2 || selected.value) return
  pending.value = true
  timer = setTimeout(async () => {
    const current = new AbortController()
    request = current
    try {
      const result = await requestJson<{members:Person[]} | Person[]>('/members/search?q=' + encodeURIComponent(input.trim()),{signal:current.signal})
      if (!current.signal.aborted) options.value = Array.isArray(result) ? result : result.members
    } catch(e) { if (!current.signal.aborted) error.value = e instanceof Error ? e.message : 'Could not search members.' }
    finally { if (!current.signal.aborted) pending.value = false }
  }, 220)
})
onBeforeUnmount(() => { clearTimeout(timer); request?.abort() })
function choose(person: Person) { selected.value = person; model.value = person.id; open.value = false; emit('picked', person) }
function clear() { selected.value = null; model.value = null; q.value=''; emit('picked',null) }
function key(event: KeyboardEvent) {
  if (event.key === 'Escape') { open.value=false; event.stopPropagation(); return }
  if (event.key === 'Tab') { open.value=false; return }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    open.value = true; event.preventDefault()
    if (filtered.value.length) active.value = (active.value + (event.key === 'ArrowDown' ? 1 : -1) + filtered.value.length) % filtered.value.length
  } else if (event.key === 'Enter' && open.value && filtered.value[active.value]) { event.preventDefault(); choose(filtered.value[active.value]!) }
}
</script>
<template>
  <div class="person-search">
    <label :for="base" class="field">{{ props.label }}</label>
    <div v-if="selected" class="selected-result" :id="base"><Check :size="17"/><span><strong>{{ selected.fullName }}</strong> <small>{{ lifeDates(selected) }}</small></span><button class="icon-button" type="button" aria-label="Clear selected person" @click="clear"><X :size="17"/></button></div>
    <div v-else class="search-field">
      <Search :size="17"/><input :id="base" v-model="q" type="search" placeholder="Type at least two characters" autocomplete="off" role="combobox" aria-autocomplete="list" :aria-expanded="open && q.trim().length >= 2" :aria-controls="base + '-results'" :aria-activedescendant="open && active >= 0 ? base + '-' + active : undefined" @focus="open = true" @input="open = true" @keydown="key" @blur="open = false">
    </div>
    <div v-if="!selected && open && q.trim().length >= 2" class="search-results">
      <div v-if="pending" class="search-status" role="status">Searching…</div>
      <div v-else-if="error" class="search-status field-error" role="alert">{{ error }}</div>
      <div v-else-if="!filtered.length" class="search-status" role="status">No matching members.</div>
      <div :id="base + '-results'" role="listbox" :aria-label="props.label">
        <button v-for="(person,i) in filtered" :id="base+'-'+i" :key="person.id" type="button" role="option" :aria-selected="i === active" tabindex="-1" @pointerdown.prevent @click="choose(person)">
          <strong>{{ person.fullName }}</strong><small>{{ lifeDates(person) }}<template v-if="person.disambiguation"> · {{ person.disambiguation }}</template><template v-else-if="person.parentNames?.length"> · Parents: {{ person.parentNames.join(', ') }}</template></small>
        </button>
      </div>
    </div>
  </div>
</template>
