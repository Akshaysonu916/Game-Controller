/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'xbox-green': '#107C10',
                'xbox-red': '#E81123',
                'xbox-blue': '#0078D7',
                'xbox-yellow': '#FDB813'
            },
            boxShadow: {
                'red-glow': '0 0 15px rgba(232, 17, 35, 0.4)',
                'controller-btn': 'inset 0 2px 4px rgba(255, 255, 255, 0.1), 0 4px 6px rgba(0, 0, 0, 0.9)'
            }
        },
    },
    plugins: [],
}
