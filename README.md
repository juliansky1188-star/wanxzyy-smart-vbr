# WANXZYY Smart VBR

Versi sederhana untuk menghindari konflik konfigurasi encoder.

## Upload
Letakkan seluruh isi folder ini langsung di root repository GitHub Pages.

## Cara pakai
1. Buka situs melalui HTTPS.
2. Pilih video.
3. Pilih resolusi, FPS, dan kualitas.
4. Tekan Ekspor dan tunggu sampai selesai.

## Batasan penting
- Menggunakan MediaRecorder dan canvas bawaan browser, bukan encoder VBR per-frame khusus.
- Pilihan kualitas mengatur target `videoBitsPerSecond` (10, 16, atau 24 Mbps); browser dapat mengabaikan atau menyesuaikannya.
- Audio dicoba diteruskan melalui capture stream; dukungan bergantung browser.
- Format MP4 atau WebM dipilih berdasarkan dukungan browser. Safari/iOS dan Android dapat memberi hasil berbeda.
- Ekspor berlangsung secara real-time, sehingga video 1 menit dapat membutuhkan sekitar 1 menit atau lebih.
- Tidak menjamin CFR sempurna, batas bitrate keras, atau kualitas setara ekspor Alight Motion.
- Untuk file besar, tab browser dapat kehabisan memori atau dihentikan sistem.
