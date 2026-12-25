# Lompat ke Langit (React)

Butuh [Node.js](https://nodejs.org) versi LTS terbaru.

```bash
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya http://localhost:5173).
Untuk membuat versi siap unggah ke hosting: `npm run build`, hasilnya ada di folder `dist`.

## Isi folder

- `src/LompatKeLangit.jsx`: tampilan game (menu, skor, tombol kekuatan, jeda, hasil akhir)
- `src/mesin.js`: mesin game (pantulan, pijakan, musuh, dunia, gambar)
- `src/data.js`: karakter, daftar misi, dan penyimpanan rekor
- `src/gambar/`: gambar karakter
- `src/index.css`: gaya tampilan

## Mengubah game

- Misi baru: tambahkan baris di `MISI` dalam `src/data.js`.
- Tinggi pantulan: ubah `LOMPAT` di `src/mesin.js`.
- Batas tiap dunia (dalam meter): ubah angka `m` di `DUNIA` dalam `src/mesin.js`.

Gambar karakter memakai foto wajah asli. Minta izin orangnya (dan orang tuanya untuk anak-anak) sebelum game dipasang di internet.
