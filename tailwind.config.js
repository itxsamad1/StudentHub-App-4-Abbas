/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#06141B',
          900: '#0B1F29',
          800: '#123040',
          700: '#1A4154',
        },
        teal: {
          50: '#E8F7F4',
          100: '#C5EBE3',
          400: '#2BB3A0',
          500: '#0F8F7E',
          600: '#0A7264',
          700: '#085A4F',
        },
        coral: {
          400: '#FF8A6A',
          500: '#F06B4A',
          600: '#D55335',
        },
        paper: {
          50: '#F7F4EF',
          100: '#EFEAE2',
          200: '#E2D9CB',
        },
        mist: '#8AA0AB',
      },
      fontFamily: {
        display: ['Fraunces_600SemiBold'],
        displayBold: ['Fraunces_700Bold'],
        sans: ['DMSans_400Regular'],
        sansMedium: ['DMSans_500Medium'],
        sansBold: ['DMSans_700Bold'],
      },
    },
  },
  plugins: [],
};
