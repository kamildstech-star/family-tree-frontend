<script setup lang="ts">
import 'family-chart/styles/family-chart.css'
import { createChart, handlers, type Chart, type TreeDatum } from 'family-chart'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Focus, Maximize, Minus, Plus, RotateCcw } from 'lucide-vue-next'
import { buildChartData, chartBudget, chartCard } from '../lib/chart'
import type { Branch, Person } from '../lib/types'
const props = defineProps<{branch:Branch}>()
const emit = defineEmits<{ selected:[string]; fallback:[] }>()
const surface = ref<HTMLDivElement|null>(null)
const limited = ref(false), fault = ref(false), hiddenContext = ref(false)
let chart: Chart | null = null
let diagram: string | null = null
const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const contextCount = computed(() => props.branch.contextPersonIds.length)
function clean() {
  chart?.store.setOnUpdate(() => {})
  chart = null; diagram = null
  // No global or external instance is registered: listeners belong to this detached canvas.
  surface.value?.replaceChildren()
}
function render() {
  if (!surface.value) return
  const { branch } = props
  const data = buildChartData(branch)
  const cap = Math.min(branch.limits.configuredRenderInstanceCap || 250, 250)
  limited.value = !chartBudget(data, branch.rootPersonId, cap)
  fault.value = false; hiddenContext.value = false
  if (limited.value) { clean(); return }
  const nextDiagram = branch.rootPersonId + ':' + branch.scope + ':' + branch.depth
  const newView = !chart || nextDiagram !== diagram
  try {
    if (!chart) {
      chart = createChart(surface.value, data).setSingleParentEmptyCard(false).setShowSiblingsOfMain(false).setDuplicateBranchToggle(false)
        .setOrientationVertical().setCardXSpacing(236).setCardYSpacing(146)
      chart.setCardHtml()
        .setCardInnerHtmlCreator((d:TreeDatum) => chartCard(d.data.data.member as Person, d.data.id === props.branch.rootPersonId, props.branch.contextPersonIds.includes(d.data.id)))
        .setOnCardClick((_event:MouseEvent,d:TreeDatum) => emit('selected',d.data.id))
    } else chart.updateData(data)
    chart.setTransitionTime(0).setAncestryDepth(branch.scope === 'ancestors' ? branch.depth : 0).setProgenyDepth(branch.scope === 'descendants' ? branch.depth : 0)
    chart.updateMainId(branch.rootPersonId).updateTree({initial:newView,tree_position:newView?'fit':'inherit',transition_time:0})
    const rendered = chart.store.getTree()?.data || []
    if (rendered.length > cap) { limited.value=true; clean(); return }
    hiddenContext.value = data.some(p => !rendered.some(node => node.data.id === p.id))
    diagram = nextDiagram
  } catch { fault.value=true; clean() }
}
function zoom(amount:number) {
  if (!chart) return
  const current = handlers.getCurrentZoom(chart.svg).k
  const next = Math.max(0.08,Math.min(3,current*amount))
  handlers.manualZoom({amount:next/current,svg:chart.svg,transition_time:prefersReduced()?0:130})
}
function fit(reset = false) {
  if (!chart) return
  if (reset) emit('selected',props.branch.rootPersonId)
  chart.updateTree({tree_position:'fit',transition_time:0})
}
onMounted(render)
watch(() => props.branch,render,{flush:'post'})
onBeforeUnmount(clean)
</script>
<template>
  <section class="chart-section" aria-labelledby="canvas-title">
    <div class="chart-bar"><div><strong id="canvas-title">Family Chart</strong></div><div class="row-actions chart-buttons">
      <button class="icon-button" type="button" aria-label="Zoom Out" title="Zoom Out" :disabled="limited || fault" @click="zoom(1/1.25)"><Minus :size="18"/></button>
      <button class="icon-button" type="button" aria-label="Zoom In" title="Zoom In" :disabled="limited || fault" @click="zoom(1.25)"><Plus :size="18"/></button>
      <button class="icon-button" type="button" aria-label="Fit to Screen" title="Fit to Screen" :disabled="limited || fault" @click="fit()"><Maximize :size="17"/></button>
      <button class="icon-button" type="button" aria-label="Reset View" title="Reset View" :disabled="limited || fault" @click="fit(true)"><RotateCcw :size="17"/></button>
    </div></div>
    <div v-if="limited || fault" class="chart-prompt" role="status"><Focus :size="27"/><h3>{{ limited ? 'This branch is too large for the chart' : 'The chart could not be displayed' }}</h3><p>{{ limited ? 'Choose a smaller depth or open List view to see the returned family records.' : 'The family records are still available in List view.' }}</p><button type="button" class="button button-outline" @click="emit('fallback')">Open List View</button></div>
    <div ref="surface" class="f3 chart-canvas" :class="{'chart-canvas-hidden':limited || fault}" aria-label="Interactive family chart"/>
    <div v-if="!limited && !fault" class="chart-footer"><span>Drag to move. Select a card to see its member details.</span><button v-if="hiddenContext" type="button" class="chart-link" @click="emit('fallback')">View relationships not shown here in List</button><span v-else-if="contextCount">{{ contextCount }} context {{ contextCount === 1 ? 'record' : 'records' }} included</span></div>
  </section>
</template>
