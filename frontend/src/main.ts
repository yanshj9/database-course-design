import './assets/styles/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import 'element-plus/dist/index.css'    // 引入element-plus的css样式

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
