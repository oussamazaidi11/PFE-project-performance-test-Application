// tailwind.config.ts
import type { Config } from 'tailwindcss'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // Important: scan all TSX files in features/ and shared/
  ],
  theme: {
    extend: {
      colors: {
        // High-tech colors for your Performance Testing Platform
        brand: {
          dark: '#030712',
          blue: '#3b82f6',
          purple: '#9333ea',
        }
      },
      backgroundImage: {
        // This maps 'bg-main-app' to your file in the public folder
        'main-app': "url('/background.png')",
      },
    },
  },
  plugins: [],
} satisfies Config