import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Chemins relatifs : le jeu marche quel que soit le sous-dossier où il est servi.
  base: './',
  // Le résultat est versionné : le serveur n'a pas Node. WhiteNoise le sert sur /chateau-des-animaux/.
  build: { outDir: '../public/chateau-des-animaux', emptyOutDir: true },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      workbox: { globPatterns: ['**/*.{js,css,html,woff2,png,svg}'] },
      manifest: {
        name: 'Le château des animaux',
        short_name: 'Château',
        lang: 'fr',
        display: 'fullscreen',
        background_color: '#1c1a45',
        theme_color: '#1c1a45',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
})
