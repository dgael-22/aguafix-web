import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiUrl = env.VITE_API_URL ?? '';

  // El build de producción debe apuntar a la API publicada, nunca a localhost.
  if (command === 'build') {
    if (!apiUrl) {
      throw new Error('Falta VITE_API_URL (por ejemplo https://aguafix-equipo1.ddns.net)');
    }
    if (/localhost|127\.0\.0\.1/.test(apiUrl)) {
      throw new Error('VITE_API_URL no puede apuntar a localhost en el build de producción');
    }
  }

  return {
    plugins: [react()],
    // Rutas relativas: funciona en GitHub Pages (/repo/), Netlify o cualquier carpeta
    base: './',
  };
});
