// src/api/client.js —— Axios 封装：一处改后端地址，请求走自定义 adapter 进模拟后台
import axios, { AxiosError } from 'axios'
import { handle, isFailing } from './mock'

const BASE_URL = import.meta.env.VITE_API_BASE || '/api'   // 接真后台：改成 https://你的域名/api

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

export const http = axios.create({ baseURL: BASE_URL, timeout: 15000 })

// 任务六要求的 0.5~1 秒延迟放在这里：所有请求都慢半拍，加载态才看得见
http.defaults.adapter = async (config) => {
  await sleep(500 + Math.random() * 500)
  if (isFailing()) {
    throw new AxiosError('网络异常（已打开模拟故障开关）', AxiosError.ERR_NETWORK, config)
  }
  const body = handle(config)
  if (body.code !== 0) {
    throw new AxiosError(body.message, AxiosError.ERR_BAD_RESPONSE, config)
  }
  return { data: body, status: 200, statusText: 'OK', headers: {}, config, request: {} }
}

// 统一拆响应壳：调用方拿到的是 data 本身，出错继续往上抛给各层的 catch
http.interceptors.response.use(
  (res) => res.data.data,
  (err) => Promise.reject(err),
)
