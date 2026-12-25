// src/router/index.js —— Vue Router：动态路由、catch-all 404、beforeEach 守卫
import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import { useBlogStore } from '@/stores/blog'

const routes = [
  { path: '/', name: 'home', component: Home, meta: { title: '文章列表' } },
  {
    path: '/posts/:id',
    name: 'post',
    component: () => import('@/views/PostDetail.vue'),
    meta: { title: '文章详情' },
  },
  {
    path: '/new',
    name: 'new',
    component: () => import('@/views/NewPost.vue'),
    meta: { title: '写文章' },
  },
  {
    path: '/404',
    name: 'not-found',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '页面不存在' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: (to) => ({ name: 'not-found', query: { from: to.fullPath } }),
  },
]

const router = createRouter({
  history:
    import.meta.env.VITE_STATIC_DEMO === 'true'
      ? createWebHashHistory(import.meta.env.BASE_URL)
      : createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  document.title = `${to.meta.title ?? '博客'} · lab4-blog`

  if (to.name !== 'post') return

  const blog = useBlogStore()
  if (!blog.posts.length) return   // 数据还没到手先放行，由详情页取完再判空
  if (!blog.byId[Number(to.params.id)]) {
    return { name: 'not-found', query: { from: to.fullPath } }
  }
})

export default router
