import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
//
// На GitHub Pages сайт живёт по адресу https://<аккаунт>.github.io/<репозиторий>/,
// поэтому в сборке пути должны начинаться с имени репозитория. В режиме разработки
// (npm run dev) оставляем корень '/', чтобы localhost:5173 открывался как раньше.
const REPO_NAME = 'nomi-site'

export default defineConfig(({ command }) => ({
  base: command === 'build' ? `/${REPO_NAME}/` : '/',
  plugins: [react(), tailwindcss()],
}))
