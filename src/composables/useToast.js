// src/composables/useToast.js —— 模块级 ref 当全局小尾巴，谁都能 push 一条提示
import { ref } from 'vue'

const items = ref([])
let seq = 0

export function useToast() {
  function push(text, ms = 2200) {
    const id = ++seq
    items.value.push({ id, text })
    setTimeout(() => {
      items.value = items.value.filter(t => t.id !== id)
    }, ms)
  }
  return { items, push }
}
