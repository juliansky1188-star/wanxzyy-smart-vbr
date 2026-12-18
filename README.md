# WANXZYY Smart VBR v0.3

Prototype web app untuk eksperimen ekspor video H.264 melalui Mediabunny dan WebCodecs.

## Isi
- `index.html` — antarmuka aplikasi
- `app.js` — alur pemrosesan video
- `style.css` — tampilan
- `sw.js` — cache app shell
- `manifest.webmanifest` — metadata PWA

## Cara menjalankan
Deploy ke HTTPS (misalnya GitHub Pages atau Cloudflare Pages), lalu buka di browser modern. Pilih video MP4/MOV dan tekan Mulai ekspor.

## Batasan penting
- Versi ini adalah prototipe, belum diuji di iPhone 13 atau vivo V60.
- Mediabunny dimuat dari jsDelivr; koneksi internet diperlukan saat modul pertama kali dimuat.
- WebCodecs dan browser tidak selalu memberi kendali penuh terhadap bitrate/QP setiap frame.
- `quantizer: 20` adalah konfigurasi kualitas encoder, bukan algoritma custom yang menghitung kompleksitas setiap frame.
- 42 Mbps adalah target konfigurasi, bukan jaminan batas maksimum mutlak.
- 15 Mbps adalah referensi lunak, bukan minimum wajib. Encoder dapat menggunakan bitrate lebih rendah untuk adegan sederhana.
- Output 1080x1920 di konfigurasi awal adalah orientasi portrait. Video landscape mungkin perlu penyesuaian sebelum digunakan.
- Performa, codec yang tersedia, penggunaan hardware encoder, dan hasil visual berbeda antarperangkat/browser.

Ini belum merupakan VBR controller canggih per-frame. Jangan anggap hasilnya setara encoder profesional sebelum diuji dan dibandingkan.
