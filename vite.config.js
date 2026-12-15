
import adapter from '@sveltejs/adapter-static';
import { defineConfig } from 'vite';
import { withPwa } from '@vite-pwa/sveltekit';

const base = '/';

export default defineConfig({
  plugins: [
    withPwa(
      {
        adapter: adapter({
          fallback: 'index.html'
        }),
        paths: {
          base: ''
        }
      },
      {
        base,
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.ico',
          'pwa-192.png',
          'pwa-512.png',
          'apple-touch-icon.png'
        ],
        manifest: {
          name: 'InterlinearAdri',
          short_name: 'InterlinearAdri',
          description: 'Interactive Greek interlinear New Testament with lexicon.',
          start_url: base,
          scope: base,
          display: 'standalone',
          display_override: [
            'standalone',
            'minimal-ui'
          ],
          orientation: 'any',
          background_color: '#ffffff',
          theme_color: '#ffffff',
          icons: [
            {
              src: `${base}pwa-192.png`,
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: `${base}pwa-512.png`,
              sizes: '512x512',
              type: 'image/png'
            },
            {
              src: `${base}pwa-512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable'
            }
          ]
        },


kit: {
  adapterFallback: 'index.html',
  spa: true
},



maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,

generateSW: {
  globStrict: false,
  globPatterns: [
    '**/*.{js,css,html,ico,png,svg,webmanifest}',
    '**/Vaticanus_*.jpg',
    '**/lexicons/tbesg-complet.json'
  ],
  navigateFallback: `${base}index.html`,
  cleanupOutdatedCaches: true
}


      }
    )
  ]
});
