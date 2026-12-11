import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: mode === 'development'
    ? {
        alias: {
          'react-compiler-runtime': '/src/reactCompilerRuntime.ts',
        },
      }
    : undefined,
  optimizeDeps: {
    exclude: ['@dagrejs/dagre', '@xyflow/react', 'mermaid', 'recharts', 'react-compiler-runtime'],
  },
}))