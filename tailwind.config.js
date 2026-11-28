/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F3EB',
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#EEECE3',
          subtle: '#FAF8F3',
        },
        ink: {
          DEFAULT: '#222522',
          muted: '#68675F',
          subtle: '#8B8980',
        },
        cobalt: {
          DEFAULT: '#315CDB',
          soft: '#EBF0FC',
          deep: '#2446AD',
        },
        coral: {
          DEFAULT: '#F07855',
          soft: '#FDEEE9',
          deep: '#D45A37',
        },
        lime: {
          DEFAULT: '#B7D66B',
          soft: '#F2F7E4',
          ink: '#3F5215',
        },
        botanical: {
          DEFAULT: '#34785B',
          soft: '#E8F3EE',
        },
        stone: {
          DEFAULT: '#E3E0D6',
          strong: '#CEC9BC',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'soft': '0 1px 2px rgba(34, 37, 34, 0.04), 0 4px 14px rgba(34, 37, 34, 0.04)',
        'lift': '0 4px 16px rgba(34, 37, 34, 0.07), 0 1px 3px rgba(34, 37, 34, 0.05)',
        'sheet': '0 18px 48px rgba(34, 37, 34, 0.14)',
      },
      animation: {
        'fade-in': 'fadeIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fadeIn': 'fadeIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
