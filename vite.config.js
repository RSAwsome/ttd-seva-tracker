import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/ttd-seva-tracker/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.svg', 'icon-512.svg'],
      manifest: {
        name: 'TTD Seva & Yatra Tracker',
        short_name: 'TTD Tracker',
        description: 'Track TTD 300RS SED, Virtual Seva, Arjitha Seva, Trains, Accommodation, PAC Lockers & Aadhaar Cooling-Off',
        theme_color: '#7C1D26',
        background_color: '#FDFBF7',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/ttd-seva-tracker/',
        start_url: '/ttd-seva-tracker/',
        icons: [
          {
            src: 'icon-192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          },
          {
            src: 'icon-512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ]
});
