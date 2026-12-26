import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Runs the /api functions during "npm run dev" (Vercel does this in production)
const localApi = () => ({
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url, 'http://localhost')
      const path = url.pathname.replace(/\/$/, '')
      const slug = path.match(/^\/api\/documents\/([\w-]+)$/)?.[1]
      const file = slug ? '/api/documents/[slug].js'
        : { '/api/documents': '/api/documents/index.js', '/api/chat': '/api/chat.js', '/api/feedback': '/api/feedback.js', '/api/admin/login': '/api/admin/login.js' }[path]
      if (!file) return next()
      req.query = { ...Object.fromEntries(url.searchParams), ...(slug && { slug }) }
      res.status = (code) => ((res.statusCode = code), res)
      res.json = (data) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify(data))
      }
      try {
        let raw = ''
        req.setEncoding('utf8')
        for await (const chunk of req) {
          raw += chunk
          if (raw.length > 100_000) return res.status(413).json({ error: 'Too large' })
        }
        try { req.body = raw ? JSON.parse(raw) : {} } catch { return res.status(400).json({ error: 'Invalid JSON' }) }
        await (await server.ssrLoadModule(file)).default(req, res)
      } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Server error' })
      }
    })
  },
})

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), '')) // server side only
  return { plugins: [react(), tailwindcss(), localApi()] }
})
