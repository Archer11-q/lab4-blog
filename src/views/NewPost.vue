<script setup>
// src/views/NewPost.vue —— 任务五：空标题拦在提交前，写进 store 后回列表
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import PostEditor from '@/components/PostEditor.vue'
import { useBlogStore } from '@/stores/blog'
import { useToast } from '@/composables/useToast'

const blog = useBlogStore()
const router = useRouter()
const { push } = useToast()

const draft = reactive({ title: '', category: '技术', content: '' })
const error = ref('')
const saving = ref(false)

const categories = computed(() => {
  const list = blog.categories.filter(c => c !== '全部')
  return list.length ? list : ['技术', '随笔', '生活']
})

async function submit() {
  if (!draft.title.trim()) {
    error.value = '标题不能为空'
    return
  }
  if (!draft.content.trim()) {
    error.value = '正文不能为空'
    return
  }
  error.value = ''
  saving.value = true
  try {
    const post = await blog.addPost({
      title: draft.title.trim(),
      content: draft.content.trim(),
      category: draft.category,
    })
    push(`已发布：${post.title}`)
    router.push('/')
  } catch (err) {
    error.value = err.message || '发布失败，请稍后再试'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="write">
    <h1>写文章</h1>
    <p class="muted">发布后立刻回到列表，新文章排在最前。</p>

    <PostEditor v-model="draft" :categories="categories" />

    <p v-if="error" class="notice notice--error">{{ error }}</p>

    <div class="actions">
      <button class="btn" type="button" @click="router.back()">取消</button>
      <button class="btn btn-primary" type="button" :disabled="saving" @click="submit">
        {{ saving ? '发布中……' : '发布' }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.write { max-width: 620px; }
.actions { display: flex; gap: 10px; margin-top: 18px; }
</style>
