import vue from '@vitejs/plugin-vue'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// During `npm run dev`, answer /api/token on this machine, using the same
// code as the Vercel function. So voice works locally without Vercel.
function localApi(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/token', async (req, res) => {
        const { GET } = await server.ssrLoadModule('/api/token.ts')
        const response: Response = await GET(new Request(`http://localhost${req.originalUrl}`))
        res.statusCode = response.status
        res.setHeader('Content-Type', 'application/json')
        res.end(await response.text())
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load .env.local (keys) into process.env for the local /api/token.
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
