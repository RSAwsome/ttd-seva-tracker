/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        temple: {
          maroon: '#7C1D26',
          maroonDark: '#5A1219',
          gold: '#C9962B',
          goldLight: '#FBF4E4',
          ivory: '#FDFBF7',
          sand: '#F5EFE6'
        }
      }
    }
  },
  plugins: []
};
