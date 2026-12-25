import vue from '@vitejs/plugin-vue'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// During `npm run dev`, answer /api/... on this machine, using the same code
// as the Vercel functions: /api/tables runs the GET/POST/DELETE exported by
// api/tables.ts, and so on. So the app works locally without Vercel.
function localApi(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const name = (req.url ?? '').split('?')[0]!.replace(/^\//, '') // "/tables?x" → "tables"
        if (!/^[a-z-]+$/.test(name)) return next()
        const api = await server.ssrLoadModule(`/api/${name}.ts`)
        const handler = api[req.method ?? 'GET']
        if (!handler) {
          res.statusCode = 405 // this file has no function for this method
          return res.end()
        }
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk)
          const response: Response = await handler(
            new Request(`http://localhost${req.originalUrl}`, {
              method: req.method,
              headers: { 'Content-Type': req.headers['content-type'] ?? '' },
              body: chunks.length ? Buffer.concat(chunks) : undefined,
            }),
          )
          res.statusCode = response.status
          res.setHeader('Content-Type', 'application/json')
          res.end(await response.text())
        } catch (e) {
          // Like Vercel: a crash in the function becomes a 500 answer.
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: (e as Error).message }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load .env.local (keys) into process.env for the local /api functions.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))

  return {
    plugins: [
      vue(),
      localApi(),
      // `npm run dev:phone` uses mode "phone": serve over https with a
      // self-signed certificate, so a phone on the same Wi-Fi may use the mic.
      ...(mode === 'phone' ? [basicSsl()] : []),
    ],
  }
})
