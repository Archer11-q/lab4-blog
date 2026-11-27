<script setup>
// src/views/PostDetail.vue —— 任务四/五：动态路由取文章、浏览量自增、评论写入并持久化
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBlogStore } from '@/stores/blog'

const route = useRoute()
const router = useRouter()
const blog = useBlogStore()

const id = computed(() => Number(route.params.id))
const post = computed(() => blog.byId[id.value])

const author = ref('')
const content = ref('')
const error = ref('')
const sending = ref(false)

async function submitComment() {
  if (!author.value.trim() || !content.value.trim()) {
    error.value = '昵称和评论内容都要填'
    return
  }
  error.value = ''
  sending.value = true
  try {
    await blog.addComment(id.value, { author: author.value.trim(), content: content.value.trim() })
    content.value = ''
  } catch (err) {
    error.value = err.message || '评论失败，请稍后再试'
  } finally {
    sending.value = false
  }
}

onMounted(async () => {
  if (!blog.posts.length) await blog.load()
  if (!post.value) return   // 取完还是没有，交给下面的提示块

  // 一次会话只记一次浏览量，和实验三保持一致
  const key = `viewed:${id.value}`
  if (!sessionStorage.getItem(key)) {
    sessionStorage.setItem(key, '1')
    await blog.view(id.value)
  }
})
</script>

<template>
  <section v-if="post">
    <h1>{{ post.title }}</h1>
    <p class="meta">
      <span class="badge">{{ post.category }}</span>
      {{ post.publishedAt }} · 浏览 {{ post.views }} · 赞 {{ post.likes }}
    </p>

    <p class="body">{{ post.content }}</p>

    <div class="actions">
      <button class="btn" type="button" @click="router.push('/')">← 返回列表</button>
      <button
        class="btn btn-primary"
        type="button"
        :disabled="post.liked"
        @click="blog.like(post.id); post.liked = true"
      >{{ post.liked ? '已点赞' : '点赞' }}</button>
    </div>

    <h2>评论（{{ post.comments.length }}）</h2>
    <ul v-if="post.comments.length" class="comments">
      <li v-for="c in post.comments" :key="c.id">
        <strong>{{ c.author }}</strong>
        <span class="muted"> · {{ c.createdAt }}</span>
        <p>{{ c.content }}</p>
      </li>
    </ul>
    <p v-else class="muted">还没有评论，来写第一条。</p>

    <form class="comment-form" @submit.prevent="submitComment">
      <input v-model="author" class="field" placeholder="昵称" />
      <textarea v-model="content" class="field" rows="3" placeholder="写点评论"></textarea>
      <p v-if="error" class="notice notice--error">{{ error }}</p>
      <button class="btn btn-primary" type="submit" :disabled="sending">
        {{ sending ? '提交中……' : '提交评论' }}
      </button>
    </form>
  </section>

  <section v-else>
    <h1>文章不存在</h1>
    <p class="muted">id={{ id }} 在数据里找不到。</p>
    <button class="btn" type="button" @click="router.replace({ name: 'not-found' })">去看 404 页</button>
  </section>
</template>

<style scoped>
.body { font-size: 16px; }

.actions { display: flex; gap: 10px; margin: 22px 0 6px; }

.comments { list-style: none; margin: 0 0 18px; padding: 0; }
.comments li { border-bottom: 1px solid var(--line); padding: 10px 0; }
.comments p { margin: 4px 0 0; }

.comment-form { display: flex; flex-direction: column; gap: 10px; max-width: 520px; }
</style>
