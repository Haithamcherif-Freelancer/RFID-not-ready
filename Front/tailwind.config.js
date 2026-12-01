/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Industry 4.0 Custom Tokens
        brand: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          200: '#BAE6FD',
          300: '#7DD3FC',
          400: '#38BDF8', // Primary accent (dark)
          500: '#0EA5E9',
          600: '#0284C7', // Primary accent (light)
          700: '#0369A1',
          800: '#075985',
          900: '#0C4A6E',
          cyan: '#22D3EE', // Secondary accent
        },
        lime: {
          300: '#E4FA66',
          400: '#D2F822', // Primary vibrant neon lime from reference UI
          500: '#C2E815',
          600: '#A4C808',
          glow: 'rgba(210, 248, 34, 0.35)',
        },
        dark: {
          bg: '#121215',         // Charcoal matte background
          subtle: '#18181D',     // Secondary background
          card: '#1B1B20',       // Card background
          elevated: '#24242B',   // Elevated card / chip / hover
          border: 'rgba(255, 255, 255, 0.07)',
          'border-focus': 'rgba(210, 248, 34, 0.4)',
          text: '#F4F4F6',       // Main text
          muted: '#8E8E98',      // Secondary text
        },
        light: {
          bg: '#F5F7FA',         // Main background
          card: '#FFFFFF',       // Card background
          subtle: '#EDF2F7',
          border: 'rgba(0, 0, 0, 0.08)',
          text: '#111827',       // Main text
          muted: '#64748B',      // Secondary text
        },
        status: {
          success: '#22C55E',
          warning: '#F59E0B',
          danger: '#EF4444',
          info: '#38BDF8',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px -5px rgba(34, 211, 238, 0.25)',
        'glow-sky': '0 0 25px -5px rgba(56, 189, 248, 0.3)',
        'card-dark': '0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.06)',
        'card-elevated': '0 8px 30px -4px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(56, 189, 248, 0.15)',
        'card-light': '0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 0 0 1px rgba(0, 0, 0, 0.06)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
