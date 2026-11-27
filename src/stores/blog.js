// src/stores/blog.js —— Pinia：全站共享的文章状态，持久化到 localStorage
import { defineStore } from 'pinia'
import * as api from '@/api/posts'

export const useBlogStore = defineStore('blog', {
  state: () => ({
    posts: [],
    status: 'idle',   // idle | loading | success | error
    error: '',
  }),

  getters: {
    // 指导书按 blog.byId[id] 取值，所以这里给对象而不是函数
    byId: (state) => Object.fromEntries(state.posts.map(p => [p.id, p])),
    categories: (state) => ['全部', ...Array.from(new Set(state.posts.map(p => p.category)))],
    totalViews: (state) => state.posts.reduce((sum, p) => sum + p.views, 0),
  },

  actions: {
    // 任务六：加载中 / 成功 / 失败三态，失败可由调用方重试
    async load() {
      this.status = 'loading'
      this.error = ''
      try {
        this.posts = await api.getPosts()
        this.status = 'success'
      } catch (err) {
        this.error = err.message || '载入失败，请稍后再试'
        this.status = 'error'
      }
    },

    async addPost(form) {
      const post = await api.createPost(form)
      this.posts.unshift(post)
      return post
    },

    // 任务三：点赞计数写进 store，界面各处（列表、详情、总数）跟着同一个数变
    async like(id) {
      const count = await api.likePost(id)
      const post = this.byId[id]
      if (post) post.likes = count
      return count
    },

    async view(id) {
      const count = await api.viewPost(id)
      const post = this.byId[id]
      if (post) post.views = count
      return count
    },

    async addComment(id, comment) {
      const created = await api.addComment(id, comment)
      const post = this.byId[id]
      if (post) post.comments.push(created)
      return created
    },
  },

  // persistedstate v4 的字段是 pick（v3 叫 paths）
  persist: {
    key: 'lab4-blog',
    pick: ['posts'],
  },
})
