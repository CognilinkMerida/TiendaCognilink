import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  // Las variables de Supabase están en el .env de la raíz del repositorio.
  const env = loadEnv(mode, '..', '');
  const supabaseKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;
  if (supabaseKey?.startsWith('sb_secret_')) {
    throw new Error('La clave de Supabase del frontend no puede ser secreta. Usa VITE_SUPABASE_PUBLISHABLE_KEY.');
  }

  const base = process.env.VITE_BASE_PATH ?? (command === 'build' ? '/TiendaCognilink/' : '/');

  return {
    base,
    envDir: '..',
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] })
    ],
  };
})
