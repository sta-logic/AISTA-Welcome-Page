/** @type {import('tailwindcss').Config} */
// Ported from tailwind_config.js, which used to be applied to the Play CDN at
// runtime. `content` is what lets the build find every class the app can emit -
// including the ones assembled inside template literals in js/*.js.
// js/data/** is generated search data: words like "table" or "fixed" in it would
// otherwise be picked up as utility classes and bloat the CSS.
module.exports = {
    content: ['./welcomepage.html', './js/**/*.js', '!./js/data/**'],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: '#FF007A',
                secondary: '#00FF7F',
                tertiary: '#00E5FF',
                background: {
                    light: '#F8FAFC',
                    dark: '#000000'
                },
                surface: {
                    light: '#FFFFFF',
                    dark: '#0A0A0A'
                }
            },
            fontFamily: {
                display: ['Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace']
            },
            boxShadow: {
                'glow-pink': '0 0 20px rgba(255, 0, 122, 0.3)',
                'glow-green': '0 0 20px rgba(0, 255, 127, 0.3)',
                'glow-cyan': '0 0 20px rgba(0, 229, 255, 0.3)',
                'premium': '0 10px 40px -10px rgba(0,0,0,0.1)'
            }
        }
    },
    plugins: []
};
