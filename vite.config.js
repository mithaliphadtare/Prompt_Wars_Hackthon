import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import planHandler from './api/plan.js';

/**
 * Custom Vite middleware so `/api/plan` executes the exact same Vercel
 * serverless handler locally during `npm run dev` and `npm run preview`.
 */
function localApiMiddleware() {
  const mount = (middlewares) => {
    middlewares.use('/api/plan', async (req, res, next) => {
      try {
        await planHandler(req, res);
      } catch (err) {
        next(err);
      }
    });
  };

  return {
    name: 'agent-trio-local-api',
    configureServer(server) {
      mount(server.middlewares);
    },
    configurePreviewServer(server) {
      mount(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => {
  // Load non-VITE server env vars (like GEMINI_API_KEY) into process.env for local dev
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }
  if (env.GEMINI_MODEL && !process.env.GEMINI_MODEL) {
    process.env.GEMINI_MODEL = env.GEMINI_MODEL;
  }

  return {
    plugins: [react(), tailwindcss(), localApiMiddleware()],
  };
});
