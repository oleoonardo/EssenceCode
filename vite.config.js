import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // Vite 8 (Rolldown) exige manualChunks no formato de função.
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('@supabase')) return 'supabase'
          if (id.includes('react-hook-form') || id.includes('@hookform') || id.includes('zod')) return 'form-vendor'
          if (id.includes('@dnd-kit') || id.includes('@uiw/react-codemirror') || id.includes('@codemirror') || id.includes('@lezer')) return 'ui-vendor'
          if (id.includes('react-router') || id.includes('/react-dom/') || id.includes('/react/') || id.includes('/scheduler/')) return 'react-vendor'
        }
      }
    }
  }
})
