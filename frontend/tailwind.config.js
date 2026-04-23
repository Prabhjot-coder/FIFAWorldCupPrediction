/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Stadium dark background
        pitch: {
          950: '#030B1F',
          900: '#071330',
          800: '#0D1E48',
          700: '#122660',
        },
        // Electric blue (Argentina / Chelsea)
        primary: {
          50:  '#eff8ff',
          100: '#dbeffe',
          400: '#38bdf8',
          500: '#0EA5E9',
          600: '#0077C8',
          700: '#005fa3',
          800: '#00407a',
          900: '#002952',
        },
        // Brazil gold
        gold: {
          300: '#fde68a',
          400: '#FFD700',
          500: '#f59e0b',
          600: '#d97706',
        },
        // Spain / Manchester red
        fire: {
          400: '#f87171',
          500: '#ef4444',
          600: '#C60B1E',
          700: '#9b0a17',
        },
        // Pitch green
        grass: {
          400: '#4ade80',
          500: '#22c55e',
          600: '#00A651',
          700: '#15803d',
        },
        // Orange accent (Netherlands)
        orange: {
          400: '#fb923c',
          500: '#f97316',
        },
      },
      fontFamily: {
        sans:   ['Inter', 'system-ui', 'sans-serif'],
        jersey: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'stadium-gradient': 'linear-gradient(135deg, #030B1F 0%, #071330 50%, #0D1E48 100%)',
        'jersey-stripe':    'repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(255,255,255,0.03) 8px, rgba(255,255,255,0.03) 16px)',
        'hero-glow':        'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(0,119,200,0.35), transparent)',
        'gold-glow':        'radial-gradient(ellipse 60% 40% at 50% 110%, rgba(255,215,0,0.2), transparent)',
        'card-shine':       'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 50%)',
      },
      animation: {
        'pulse-slow':   'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'bounce-slow':  'bounce 2s infinite',
        'spin-slow':    'spin 3s linear infinite',
        'shimmer':      'shimmer 2s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
      },
      boxShadow: {
        'glow-blue':   '0 0 20px rgba(0,119,200,0.4)',
        'glow-gold':   '0 0 20px rgba(255,215,0,0.35)',
        'glow-red':    '0 0 20px rgba(198,11,30,0.4)',
        'glow-green':  '0 0 20px rgba(0,166,81,0.35)',
        'card':        '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover':  '0 8px 40px rgba(0,119,200,0.25)',
      },
      screens: { xs: '375px' },
    },
  },
  plugins: [],
}
