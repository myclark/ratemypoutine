import './style.css'
import { createApp } from 'vue'
import App from './App.vue'
import { Quasar } from 'quasar'
import '@quasar/extras/material-icons/material-icons.css'
import 'quasar/src/css/index.sass'
import { router } from './router'

createApp(App)
  .use(Quasar, {})
  .use(router)
  .mount('#app')
