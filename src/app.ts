import './style.css'
import { createApp, h, type DefineComponent } from 'vue'
import { createInertiaApp } from '@inertiajs/vue3'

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
