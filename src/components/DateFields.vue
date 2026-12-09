<script setup lang="ts">
import type { LifeDate } from '../lib/types'
import FieldError from './FieldError.vue'
const model = defineModel<LifeDate>({required:true})
defineProps<{ label:string; error?:string }>()
const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
function setPrecision() {
  if (model.value.precision === 'unknown') { model.value.year = null; model.value.qualifier = 'exact' }
  if (model.value.precision === 'unknown' || model.value.precision === 'year') model.value.month = null
  if (model.value.precision !== 'day') model.value.day = null
}
</script>
<template>
  <fieldset class="date-fields">
    <legend>{{ label }}</legend>
    <label class="field">Date precision<select v-model="model.precision" @change="setPrecision"><option value="unknown">Unknown</option><option value="year">Year only</option><option value="month">Month and year</option><option value="day">Complete date</option></select></label>
    <div class="date-numbers" v-if="model.precision !== 'unknown'">
      <label class="field">Year<input v-model.number="model.year" type="number" inputmode="numeric" min="1" max="9999" required></label>
      <label v-if="model.precision !== 'year'" class="field">Month<select v-model="model.month" required><option :value="null">Select month</option><option v-for="(month,i) in months" :key="month" :value="i+1">{{ month }}</option></select></label>
      <label v-if="model.precision === 'day'" class="field">Day<input v-model.number="model.day" type="number" inputmode="numeric" min="1" max="31" required></label>
    </div>
    <label v-if="model.precision !== 'unknown'" class="check"><input type="checkbox" :checked="model.qualifier === 'about'" @change="model.qualifier = ($event.target as HTMLInputElement).checked ? 'about' : 'exact'"> Approximate date</label>
    <FieldError :message="error"/>
  </fieldset>
</template>
