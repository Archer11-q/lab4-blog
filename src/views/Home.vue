<script setup>
// src/views/Home.vue —— 任务一/二/三/六：列表、搜索过滤、点赞、三态与重试
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import PostItem from '@/components/PostItem.vue'
import { useBlogStore } from '@/stores/blog'

const blog = useBlogStore()
const router = useRouter()

const keyword = ref('')
const category = ref('全部')
const sortBy = ref('time')   // time | likes | views

// 监听器：改了搜索词就把分类放回「全部」，否则两个条件叠加容易筛成空列表却看不出原因
watch(keyword, () => { category.value = '全部' })

const sorted = computed(() => {
  const list = [...blog.posts]
  if (sortBy.value === 'likes') return list.sort((a, b) => b.likes - a.likes)
  if (sortBy.value === 'views') return list.sort((a, b) => b.views - a.views)
  return list.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
})

// 计算属性：过滤是派生值，不另存一份 state
const filtered = computed(() => {
  const kw = keyword.value.trim()
  return sorted.value.filter(p =>
    (category.value === '全部' || p.category === category.value) &&
    (!kw || p.title.includes(kw) || p.summary.includes(kw)),
  )
})

async function onLike(id) {
  await blog.like(id)
  const post = blog.byId[id]
  if (post) post.liked = true   // 本会话只允许赞一次，按钮随即禁用
}

function open(id) {
  router.push(`/posts/${id}`)
}

onMounted(() => {
  if (blog.status !== 'success') blog.load()
})
</script>

<template>
  <section>
    <h1>文章列表</h1>
    <p class="muted">共 {{ blog.posts.length }} 篇 · 累计浏览 {{ blog.totalViews }}</p>

    <!-- 任务六：加载中（idle 也算，否则首帧会闪一下空态） -->
    <p v-if="blog.status === 'loading' || blog.status === 'idle'" class="notice">正在载入……</p>

    <!-- 任务六：失败与重试 -->
    <div v-else-if="blog.status === 'error'" class="notice notice--error">
      {{ blog.error }}
      <button class="btn" type="button" @click="blog.load()">重试</button>
    </div>

    <template v-else>
      <div class="toolbar">
        <input v-model="keyword" class="field" placeholder="搜标题或摘要" />
        <select v-model="sortBy" class="field sort">
          <option value="time">按时间</option>
          <option value="likes">按点赞</option>
          <option value="views">按浏览</option>
        </select>
      </div>

      <div class="chips">
        <button
          v-for="c in blog.categories"
          :key="c"
          class="chip"
          type="button"
          :aria-pressed="category === c"
          @click="category = c"
        >{{ c }}</button>
      </div>

      <ul v-if="filtered.length" class="list">
        <PostItem
          v-for="p in filtered"
          :key="p.id"
          :post="p"
          @like="onLike"
          @open="open"
        />
      </ul>

      <!-- 任务二：空结果给空态，而不是一片空白 -->
      <p v-else class="empty">没有匹配的文章，换个词试试。</p>
    </template>
  </section>
</template>

<style scoped>
.sort { width: 140px; flex: none; }

.chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 14px; }

.list .btn { margin-left: 8px; }
</style>
