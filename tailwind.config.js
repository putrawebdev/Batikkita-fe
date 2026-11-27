/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sogan: '#4B2E1F',      // Deep Sogan: judul, bagian gelap, footer
        java: '#795039',       // Java Brown: tombol utama
        terracotta: '#A66A3F', // aksen, hover
        sand: '#D5B184',       // Golden Sand: ornamen, sorotan
        cream: '#F4EBDD',      // latar utama
        warm: '#FFFDF8',       // kartu dan permukaan isi
        ink: '#352319',        // teks utama
        muted: '#8A7563',      // teks sekunder
        line: '#E3D3C0',       // garis dan pemisah
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Poppins', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
