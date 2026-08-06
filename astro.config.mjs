// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import icon from 'astro-icon';

import tailwindcss from '@tailwindcss/vite';

const site =
  process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://hyperrealitycompany.com';

export default defineConfig({
  site,

  integrations: [react(), icon()],

  devToolbar: { enabled: false },

  image: {
    remotePatterns: [{ protocol: 'https', hostname: 'hyperrealitycompany.com' }],
  },

  vite: {
    plugins: [tailwindcss()],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vendor-three-core',
                test: /node_modules[\\/]three[\\/]build[\\/]three\.core\.js$/,
                priority: 40,
              },
              {
                name: 'vendor-three-webgl',
                test: /node_modules[\\/]three[\\/]build[\\/]three\.module\.js$/,
                priority: 30,
              },
              {
                name: 'vendor-3d',
                test: /node_modules[\\/](?:@react-three[\\/](?:drei|fiber)|its-fine|react-reconciler|react-use-measure|suspend-react|three-stdlib|zustand)[\\/]/,
                priority: 20,
                maxSize: 350000,
              },
            ],
          },
        },
      },
    },
    optimizeDeps: {
      include: ['three', '@react-three/fiber', '@react-three/drei'],
    },
  },
});
