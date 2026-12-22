/// <reference types="vitest/config" />
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

import {
  INSTAGRAM_HANDLE,
  normalizeInstagramHandle,
  readInstagramPreview,
} from './api/instagramPreviewCore.ts'

function instagramPreviewDev(): Plugin {
  return {
    name: 'instagram-preview-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? ''
        if (!url.startsWith('/api/instagram-preview')) {
          next()
          return
        }
        if (req.method && req.method !== 'GET') {
          res.statusCode = 405
          res.setHeader('Allow', 'GET')
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }
        const handle = normalizeInstagramHandle(
          new URL(url, 'http://localhost').searchParams.get('handle') ?? '',
        )
        res.setHeader('Content-Type', 'application/json')
        if (!INSTAGRAM_HANDLE.test(handle)) {
          res.statusCode = 400
          res.end(JSON.stringify({ ok: false, error: 'Enter a public Instagram handle.' }))
          return
        }
        const profile = await readInstagramPreview(handle)
        res.statusCode = 200
        res.end(JSON.stringify(profile))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] == null) process.env[key] = value
  }

  return {
    plugins: [instagramPreviewDev(), react(), tailwindcss()],
    server: {
      proxy: {
        '/api': {
          target: process.env.VITE_API_PROXY ?? 'https://projectbacklight.com',
          changeOrigin: true,
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
      globals: true,
    },
  }
})