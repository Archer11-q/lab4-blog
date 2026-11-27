<script setup>
// src/views/NotFound.vue —— 任务四：乱输地址落到这里，from 由守卫或 catch-all 带过来
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const from = computed(() => String(route.query.from || route.fullPath))
</script>

<template>
  <section class="oops">
    <h1>404</h1>
    <p class="muted">没有 <code>{{ from }}</code> 这个页面。</p>
    <RouterLink class="btn btn-primary" :to="{ name: 'home' }">回列表</RouterLink>
  </section>
</template>

<style scoped>
.oops { padding-top: 40px; }
.oops h1 { font-size: 44px; margin-bottom: 0; }
.oops .btn { display: inline-block; margin-top: 18px; }
.oops code { background: #f4f6f8; padding: 2px 6px; border-radius: 4px; }
</style>
