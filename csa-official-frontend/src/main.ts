import { createApp } from 'vue'
import { pinia } from '@/store/pinia'
import router from '@/router'
import App from './App.vue'
import { startAppearance } from '@/lib/appearance'
import './style.css'
import './workspace.css'
import './desk.css'
import './workspace-navigation.css'
import './views/overview/overview.css'
import './views/desk/music/publicEntry'

const stopAppearance = startAppearance()
if (import.meta.hot) import.meta.hot.dispose(stopAppearance)

createApp(App).use(pinia).use(router).mount('#app')
