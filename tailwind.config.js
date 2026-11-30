/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        khadi: '#F8F4EC',
        sandstone: '#EFE8DA',
        surface: '#FFFDF9',
        ink: '#1C1917',
        muted: '#57534E',
        mayur: {
          DEFAULT: '#0D4F4B',
          dark: '#083633',
          blue: '#164E63',
          soft: '#E6F0EF',
        },
        zari: {
          DEFAULT: '#B68938',
          light: '#D4AF63',
          dark: '#8C6623',
        },
        vermilion: {
          DEFAULT: '#9E2A2B',
          dark: '#7A1E1F',
          soft: '#F9ECEC',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        atelier: '0 10px 28px -12px rgba(13, 79, 75, 0.14), 0 2px 6px -1px rgba(28, 25, 23, 0.05)',
        lifted: '0 18px 36px -14px rgba(13, 79, 75, 0.2), 0 4px 10px -2px rgba(28, 25, 23, 0.07)',
        sheet: '0 24px 60px -15px rgba(28, 25, 23, 0.28)',
      },
    },
  },
  plugins: [],
};
