import './style.css'
import { createApp, h, type DefineComponent } from 'vue'
import { createInertiaApp, router } from '@inertiajs/vue3'

const pages = import.meta.glob<{ default: DefineComponent }>('./pages/**/*.vue')
void createInertiaApp({
  title: (title) => title ? `${title} | Family Tree` : 'Family Tree',
  resolve: async (name) => {
    const load = pages[`./pages/${name}.vue`]
    if (!load) throw new Error(`Unknown Family Tree page: ${name}`)
    return (await load()).default
  },
  setup({ el, App, props, plugin }) { createApp({ render: () => h(App, props) }).use(plugin).mount(el) },
  progress: { color: '#d49b51', showSpinner: false },
})

// Inertia restores browser-history snapshots immediately. Refresh the private
// data afterward so Back cannot leave an edited person or revoked view stale.
router.on('navigate', ({detail}) => {
  if (detail.type !== 'history' || !['Tree','Directory','Members/Show'].includes(detail.page.component)) return
  const previousUrl = detail.page.url
  queueMicrotask(() => {
    if (window.location.pathname + window.location.search === previousUrl.split('#')[0]) router.reload()
  })
})
