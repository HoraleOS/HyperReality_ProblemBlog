// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  integrations: [react()],

  // La barra de dev de Astro generaba errores 504 "Outdated Optimize Dep" en consola
  // (ruido de dev, no afecta el sitio). La desactivamos para una consola limpia.
  devToolbar: { enabled: false },

  vite: {
    plugins: [tailwindcss()],
    // Pre-bundlear las deps 3D pesadas al arranque evita que Vite re-optimice a mitad
    // de sesión cuando la isla client:visible las carga (causaba errores 504
    // "Outdated Optimize Dep" en dev).
    optimizeDeps: {
      include: ['three', '@react-three/fiber', '@react-three/drei'],
    },
  }
});