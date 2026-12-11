/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        portal: {
          bg: '#F4F3F8',
          ink: '#1C1B2E',
          soft: '#5C5A72',
          muted: '#9B98B0',
          line: '#E8E6F0',
          purple: '#8B7CFF',
          purpleSoft: '#EDE9FF',
          purpleDeep: '#6C5CE7',
          mint: '#C8F5E4',
          peach: '#FFE1C7',
          lilac: '#E4D9FF',
          nav: '#1F1E2E',
        },
      },
      fontFamily: {
        sans: ['DMSans_400Regular'],
        sansMedium: ['DMSans_500Medium'],
        sansBold: ['DMSans_700Bold'],
        display: ['Fraunces_600SemiBold'],
        displayBold: ['Fraunces_700Bold'],
      },
    },
  },
  plugins: [],
};
