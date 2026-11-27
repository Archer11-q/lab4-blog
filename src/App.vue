<script setup>
// src/App.vue —— 外壳：provide 站点名给导航与页脚，RouterView 用动态组件渲染当前页
import { provide } from 'vue'
import TopNav from '@/components/TopNav.vue'
import ToastHost from '@/components/ToastHost.vue'

const siteName = '我的博客'
provide('siteName', siteName)
</script>

<template>
  <div class="shell">
    <TopNav />
    <main class="main">
      <RouterView v-slot="{ Component }">
        <component :is="Component" />
      </RouterView>
    </main>
    <footer class="footer">© 2026 {{ siteName }} · 实验四 Vue3 迁移</footer>
    <ToastHost />
  </div>
</template>
