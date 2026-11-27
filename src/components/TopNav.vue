<script setup>
// src/components/TopNav.vue —— inject 站点名、显示全局加载态、带一个模拟故障开关
import { inject, ref } from 'vue'
import { useBlogStore } from '@/stores/blog'
import { isFailing, setFailing } from '@/api/mock'

const siteName = inject('siteName', '我的博客')
const blog = useBlogStore()
const failing = ref(isFailing())

function toggleFail(e) {
  failing.value = e.target.checked
  setFailing(failing.value)
}
</script>

<template>
  <header class="nav">
    <div class="nav-inner">
      <RouterLink class="brand" :to="{ name: 'home' }">{{ siteName }}</RouterLink>
      <nav class="links">
        <RouterLink :to="{ name: 'home' }">列表</RouterLink>
        <RouterLink :to="{ name: 'new' }">写文章</RouterLink>
      </nav>
      <span v-if="blog.status === 'loading'" class="loading">正在载入……</span>
      <label class="fail">
        <input type="checkbox" :checked="failing" @change="toggleFail" />
        模拟接口故障
      </label>
    </div>
  </header>
</template>

<style scoped>
.nav { border-bottom: 1px solid var(--line); }

.nav-inner {
  max-width: var(--maxw);
  margin: 0 auto;
  padding: 14px 20px;
  display: flex;
  align-items: center;
  gap: 18px;
}

.brand { font-weight: 600; color: var(--fg); }
.brand:hover { text-decoration: none; }

.links { display: flex; gap: 14px; font-size: 14px; }
.links a { color: var(--muted); }
.links a:hover { color: var(--fg); text-decoration: none; }
.links a.router-link-active { color: var(--accent); }

.loading { color: var(--muted); font-size: 13px; }

.fail {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--muted);
  cursor: pointer;
  user-select: none;
}
.fail input { accent-color: var(--accent); }
</style>
