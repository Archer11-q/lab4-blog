<script setup>
// src/components/PostItem.vue —— 任务一：列表项拆成组件，数据靠 props 进，点赞靠 emits 出
const props = defineProps({
  post: { type: Object, required: true },
})

const emit = defineEmits(['like', 'open'])
</script>

<template>
  <li class="item">
    <button class="row" type="button" @click="emit('open', props.post.id)">
      <h3>{{ props.post.title }}</h3>
      <p class="meta">
        <span class="badge">{{ props.post.category }}</span>
        {{ props.post.publishedAt }} · 浏览 {{ props.post.views }} · 赞 {{ props.post.likes }} · 评论 {{ props.post.comments.length }}
      </p>
      <p class="summary">{{ props.post.summary }}</p>
    </button>
    <button
      class="like"
      type="button"
      :disabled="props.post.liked"
      @click.stop="emit('like', props.post.id)"
    >
      {{ props.post.liked ? '已赞' : '点赞' }}
    </button>
  </li>
</template>

<style scoped>
.item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.row { flex: 1; min-width: 0; }
.row h3 { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.summary {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.like {
  flex: none;
  font: inherit;
  font-size: 13px;
  color: var(--muted);
  background: transparent;
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 3px 12px;
  cursor: pointer;
}
.like:hover:not(:disabled) { color: var(--accent); border-color: var(--accent); }
.like:disabled { opacity: .6; cursor: default; }
</style>
