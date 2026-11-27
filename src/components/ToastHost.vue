<script setup>
// src/components/ToastHost.vue —— Teleport 把提示挂到 body，不受页面容器裁剪
import { useToast } from '@/composables/useToast'

const { items } = useToast()
</script>

<template>
  <Teleport to="body">
    <div v-if="items.length" class="toast-host">
      <p v-for="t in items" :key="t.id" class="toast">{{ t.text }}</p>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-host {
  position: fixed;
  right: 20px;
  bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 20;
}

.toast {
  margin: 0;
  background: #1f2328;
  color: #fff;
  font-size: 14px;
  padding: 8px 14px;
  border-radius: 6px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, .16);
}
</style>
