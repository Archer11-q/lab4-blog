# lab4-blog —— 实验四 Vue3 博客迁移（Vue 3 + Vite + Vue Router + Pinia + Axios）

把实验三的 Next.js 博客用 Vue 3 重写一遍。功能：文章列表、搜索过滤、分类切换、点赞、浏览量、详情、发布、评论，全部走客户端；数据由 Axios 请求一个带延迟的模拟后台，并用 Pinia 持久化到 localStorage。

## 本地运行

```bash
pnpm install
pnpm dev            # http://localhost:5173
pnpm build          # 产物在 dist/
pnpm preview
```

## 与实验三的结构对照

| 层 | Vue3 版 | Next.js 版 |
|---|---|---|
| 页面 | `views/Home.vue`、`views/PostDetail.vue`、`views/NewPost.vue`、`views/NotFound.vue` | `app/page.tsx`、`app/posts/[slug]/page.tsx` |
| 路由 | `src/router/index.js`（含 `beforeEach` 守卫与 catch-all） | 文件路由 |
| 状态 | `src/stores/blog.js`（Pinia + persist） | Zustand / 服务端 data 层 |
| 请求 | `src/api/client.js`（Axios 实例 + 自定义 adapter）、`src/api/posts.js`、`src/api/mock.js` | `lib/*.ts` 直读文件数据库 |
| 组件 | `components/TopNav.vue`、`PostItem.vue`、`PostEditor.vue`、`ToastHost.vue` | `components/*.tsx` |

## 六个任务对应的位置

| 任务 | 关键代码 |
|---|---|
| 任务一 组件化 | `components/PostItem.vue` 收 `props.post`，`Home.vue` 里 `v-for` 渲染，点赞 `emit('like')` |
| 任务二 列表与搜索 | `Home.vue` 的 `keyword` + `computed filtered` + `v-if="!filtered.length"` 空态，`watch(keyword)` 重置分类 |
| 任务三 点赞与浏览量 | `stores/blog.js` 的 `like()` / `view()`，`persist: { pick: ['posts'] }` |
| 任务四 详情与路由 | `router/index.js` 的 `/posts/:id`、`beforeEach` 挡非法 id 转 `/404?from=…` |
| 任务五 发布与评论 | `views/NewPost.vue` 空标题拦截 + `router.push('/')`，`views/PostDetail.vue` 的评论表单 |
| 任务六 加载与错误 | `api/client.js` adapter 里 0.5~1s 延迟与故障开关，`Home.vue` 三态与「重试」 |

## 部署

- 腾讯云 EdgeOne Makers（主地址，深链接刷新已实测可用）：
  https://lab4-blog-0r4mvreq.edgeone.cool?eo_token=f772c94c6e669f6463a1290ca0a6ec80&eo_time=1795745949
  地址须整串打开（默认域名带访问令牌），每次进入续 3 小时会话。`edgeone.json` 里 `outputDirectory: dist` 与 `rewrites: /** → /index.html` 负责 SPA 回退。
- 腾讯云 CloudBase 静态网站托管（子路径，入口可访问；深链接刷新需把「报错首页」指向 `/lab4-blog/index.html`）：
  https://exp1-ssr-lab-d4giuf63la426d285-1492091570.tcloudbaseapp.com/lab4-blog/
  这份产物用 `VITE_BASE=/lab4-blog/` 构建。

构建命令：根路径部署用 `pnpm build`（默认 `base: '/'`）；子路径部署用 `VITE_BASE=/lab4-blog/ pnpm build`。

## 数据说明

模拟后台的数据表放在浏览器 `localStorage`（键 `lab4-mock-db`），所以刷新、重开标签页都在，但它是**按浏览器隔离**的：换设备或清缓存会回到 6 篇初始文章，同学之间看不到彼此发的文章。这正是实验三用 Node 写 `data/*.json`、任务十一要接数据库的原因。导航栏的「模拟接口故障」开关用来复现失败态与重试。

## 提交信息规范

`feat: 完成发布文章` / `fix: 修复 404 跳转丢参数` 格式。
