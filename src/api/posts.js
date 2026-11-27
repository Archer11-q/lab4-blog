// src/api/posts.js —— 博客接口定义（与实验三的文件数据库一一对应）
import { http } from './client'

export const getPosts = () => http.get('/posts')
export const getPost = (id) => http.get(`/posts/${id}`)
export const createPost = (post) => http.post('/posts', post)
export const likePost = (id) => http.post(`/posts/${id}/likes`)
export const viewPost = (id) => http.post(`/posts/${id}/views`)
export const getComments = (id) => http.get(`/posts/${id}/comments`)
export const addComment = (id, comment) => http.post(`/posts/${id}/comments`, comment)
