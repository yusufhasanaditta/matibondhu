/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand greens (fixed across themes)
        brand: {
          50: '#EEF7F0',
          100: '#DCEFE1',
          200: '#B7DEC1',
          300: '#86C697',
          400: '#4FA968',
          500: '#23894A',
          600: '#17773F',
          700: '#126334',
          800: '#0F4F2B',
          900: '#0B3D22',
          950: '#072A17',
        },
        leaf: '#7CC243',
        soil: { 400: '#A0773A', 500: '#7A5A1E', 600: '#5E4414' },
        // Theme-aware semantic tokens
        page: v('page'),
        surface: v('surface'),
        subtle: v('subtle'),
        line: v('line'),
        ink: v('ink'),
        'ink-2': v('ink-2'),
        'ink-3': v('ink-3'),
      },
      fontFamily: {
        sans: ['"Hind Siliguri"', 'system-ui', 'sans-serif'],
        display: ['"Baloo Da 2"', '"Hind Siliguri"', 'sans-serif'],
        script: ['"Caveat"', 'cursive'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(16 60 34 / 0.04), 0 4px 16px rgb(16 60 34 / 0.06)',
        lift: '0 8px 30px rgb(16 60 34 / 0.12)',
        glow: '0 0 0 4px rgb(35 137 74 / 0.18)',
      },
      borderRadius: { xl2: '1.125rem' },
      keyframes: {
        wave: { '0%,100%': { transform: 'scaleY(0.35)' }, '50%': { transform: 'scaleY(1)' } },
        ring: { '0%': { transform: 'scale(1)', opacity: '0.55' }, '100%': { transform: 'scale(1.9)', opacity: '0' } },
        rise: { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        blink: { '0%,80%,100%': { opacity: '0.2' }, '40%': { opacity: '1' } },
      },
      animation: {
        wave: 'wave 1s ease-in-out infinite',
        ring: 'ring 1.6s ease-out infinite',
        rise: 'rise .35s ease-out both',
        float: 'float 5s ease-in-out infinite',
        blink: 'blink 1.2s infinite',
      },
    },
  },
  plugins: [],
}
