// src/api/mock.js —— 模拟后台：localStorage 当数据库，接口带延迟与可开关故障
// 迁移自实验三的 data/*.json 文件数据库：实验四没有 Node 运行时，把同一张表放进浏览器本地
const DB_KEY = 'lab4-mock-db'
const FAIL_KEY = 'lab4-fail'

const seed = [
  {
    id: 1, title: '你好，博客站', category: '技术',
    summary: '从 Next.js 迁到 Vue3 的起点',
    content: '同一份博客，React 版靠 useState 与 Server Actions，Vue 版靠 ref 与 Pinia。页面结构没变，变的是数据住在哪一层。',
    publishedAt: '2026-10-01', likes: 3, views: 12,
    comments: [{ id: 1, author: '同学甲', content: '界面比上一版清爽', createdAt: '2026-10-02' }],
  },
  {
    id: 2, title: '响应式到底在响应什么', category: '技术',
    summary: 'ref、reactive、computed 的分工',
    content: 'ref 包一个值，reactive 包一个对象，computed 是从已有数据算出来的新数据。算出来的东西不该再存一份 state。',
    publishedAt: '2026-10-02', likes: 1, views: 8, comments: [],
  },
  {
    id: 3, title: '组件通信的四条路', category: '技术',
    summary: 'props/emits、defineModel、provide/inject、插槽',
    content: '父子用 props 和 emits，双向用 defineModel，跨层用 provide/inject，内容替换用插槽。选哪条取决于数据归谁管。',
    publishedAt: '2026-10-04', likes: 5, views: 21, comments: [],
  },
  {
    id: 4, title: '路由守卫能替页面挡掉什么', category: '技术',
    summary: 'beforeEach 里做标题与非法 id 拦截',
    content: '动态路由 /posts/:id 拿到的是字符串，转成数字再查表；查不到就在守卫里改道 404，省得详情页自己判空。',
    publishedAt: '2026-10-06', likes: 2, views: 6, comments: [],
  },
  {
    id: 5, title: '校园生活随笔', category: '生活',
    summary: '图书馆靠窗的位置',
    content: '早上八点占不到位子，改成晚上七点去。写博客也一样，先跑起来再谈优化。',
    publishedAt: '2026-10-08', likes: 4, views: 15, comments: [],
  },
  {
    id: 6, title: '加载、成功、失败', category: '随笔',
    summary: '三态不是三个 if，是三种界面',
    content: '请求没回来要有骨架，回来了要有空态，失败了要能重试。少了任何一态，用户就只能刷新。',
    publishedAt: '2026-10-10', likes: 0, views: 3, comments: [],
  },
]

function load() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* 数据坏了就重建 */ }
  const db = { posts: structuredClone(seed) }
  save(db)
  return db
}

function save(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

function safeParse(text) {
  if (!text) return {}
  try { return typeof text === 'string' ? JSON.parse(text) : text } catch { return {} }
}

function nextId(posts) {
  return posts.reduce((max, p) => Math.max(max, p.id), 0) + 1
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function summarize(content) {
  return content.length > 28 ? content.slice(0, 28) + '……' : content
}

// 故障开关：打开后所有请求直接抛网络错误，用来演示失败态与重试
export function setFailing(on) {
  localStorage.setItem(FAIL_KEY, on ? '1' : '0')
}

export function isFailing() {
  return localStorage.getItem(FAIL_KEY) === '1'
}

export function resetDb() {
  localStorage.removeItem(DB_KEY)
  load()
}

// 统一响应体 { code, message, data }，code 非 0 由 client 的拦截器转成异常
export function handle(config) {
  const method = (config.method || 'get').toLowerCase()
  const path = ((config.baseURL || '') + (config.url || '')).split('?')[0].replace(/^\/api/, '')
  const seg = path.split('/').filter(Boolean)
  const body = safeParse(config.data)
  const db = load()
  const posts = db.posts
  const ok = (data) => ({ code: 0, message: 'ok', data })

  if (seg[0] !== 'posts') return { code: 404, message: `未知接口 ${path}`, data: null }

  if (seg.length === 1) {
    if (method === 'get') return ok(posts)
    if (method === 'post') {
      const title = String(body.title || '').trim()
      const content = String(body.content || '').trim()
      if (!title || !content) return { code: 400, message: '标题和正文不能为空', data: null }
      const post = {
        id: nextId(posts),
        title,
        category: body.category || '技术',
        summary: summarize(content),
        content,
        publishedAt: today(),
        likes: 0, views: 0, comments: [],
      }
      posts.unshift(post)
      save(db)
      return ok(post)
    }
  }

  const post = posts.find(p => p.id === Number(seg[1]))
  if (!post) return { code: 404, message: `没有 id=${seg[1]} 的文章`, data: null }

  if (seg.length === 2 && method === 'get') return ok(post)

  if (seg[2] === 'likes' && method === 'post') {
    post.likes += 1
    save(db)
    return ok(post.likes)
  }

  if (seg[2] === 'views' && method === 'post') {
    post.views += 1
    save(db)
    return ok(post.views)
  }

  if (seg[2] === 'comments') {
    if (method === 'get') return ok(post.comments)
    if (method === 'post') {
      const author = String(body.author || '').trim()
      const content = String(body.content || '').trim()
      if (!author || !content) return { code: 400, message: '昵称和评论内容都要填', data: null }
      const comment = {
        id: post.comments.reduce((max, c) => Math.max(max, c.id), 0) + 1,
        author, content, createdAt: today(),
      }
      post.comments.push(comment)
      save(db)
      return ok(comment)
    }
  }

  return { code: 400, message: `接口不支持 ${method.toUpperCase()} ${path}`, data: null }
}
