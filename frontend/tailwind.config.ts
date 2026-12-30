import type { Config } from 'tailwindcss'

/** Tokens do design system (capability `design-system`), os mesmos do app MI Dashboard. */
const surface = { DEFAULT: '#0B0E11', elevated: '#161B21', line: '#242B33' }

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface,
        ink:       { DEFAULT: '#ECEFF1', secondary: '#9AA5AD', label: '#7C868E' },
        accent:    { DEFAULT: '#FFB300', hover: '#FFC233' },
        connected: '#00E676',
        danger:    '#FF1744',
        warning:   '#FF6D00',
        nodata:    '#5A636B',
        // A escala `gray` que as telas já usam passa a ser a dos neutros do design system.
        gray: {
          50: '#F5F7F8', 100: '#ECEFF1', 200: '#DDE2E5', 300: '#C3CBD1', 400: '#9AA5AD', 500: '#7C868E',
          600: '#5A636B', 700: '#2F3741', 800: surface.line, 900: surface.elevated, 950: surface.DEFAULT,
        },
      },
      borderRadius: { chip: '6px', control: '8px', card: '16px' },
      spacing:      { 'touch-glance': '56px', 'touch-dense': '40px' },
      fontSize:     { glance: ['48px', '1'], dense: ['18px', '1.25'] },
      // Barra inferior só no celular em pé; no resto, trilho lateral.
      screens:      { rail: { raw: '(min-width: 600px), (orientation: landscape)' } },
    },
  },
  plugins: [],
} satisfies Config
