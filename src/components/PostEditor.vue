<script setup>
// src/components/PostEditor.vue —— defineModel：父组件用 v-model 直接绑草稿对象
const draft = defineModel({ type: Object, required: true })

defineProps({
  categories: { type: Array, default: () => ['技术'] },
})
</script>

<template>
  <div class="editor">
    <label class="label">
      标题
      <input v-model="draft.title" class="field" placeholder="写个标题" />
    </label>

    <label class="label">
      分类
      <select v-model="draft.category" class="field">
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
    </label>

    <label class="label">
      正文
      <textarea v-model="draft.content" class="field" rows="8" placeholder="正文在这里"></textarea>
    </label>
  </div>
</template>

<style scoped>
.editor { display: flex; flex-direction: column; gap: 14px; }

.label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  color: var(--muted);
}

select.field { width: 180px; }
</style>
