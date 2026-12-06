/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
      },
      colors: {
        arp: {
          bg: '#080812',
          bg2: '#0f0f1e',
          card: '#14142a',
          accent: '#6c63ff',
          accent2: '#a78bfa',
          accent3: '#818cf8'
        }
      }
    }
  },
  plugins: []
};
