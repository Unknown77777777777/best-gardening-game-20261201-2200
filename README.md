# Terra Tides

[![Terra Tides](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/Unknown77777777777/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/Unknown77777777777/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Game berkebun 2D di lembah rawa pesisir, oleh **Unknown77777777777** untuk kompetisi
[best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200).
Bukan waktu yang membunuh tanamanmu, tapi **Tide** (pasang): kelembapan tanah
naik-turun tiap hari, dan setiap tanaman butuh rentang kelembapan spesifik —
bukan sekadar "disiram = aman". Tanam, siram, dan panen sebelum air dan panas
mengubah tanahmu.

## Cara main

- **Tanam:** klik slot benih (atau tombol `1`–`5`), lalu klik bedeng kosong.
- **Siram:** klik bedeng bertanaman — kelembapan +20%, kaleng berkurang 1 (kapasitas 5).
- **Isi kaleng:** klik sumur di kanan-bawah, atau tekan `R`.
- **Panen:** klik bedeng READY (tanda `!` emas) — hasil masuk inventory.
- **Jual:** klik slot panen atau tombol **Jual Semua**. Harga berubah tiap hari
  menurut musim dan Tide, deterministik dari seed.
- **Akhiri hari:** tombol **Akhiri Hari** atau `N` / `Enter`. Tanaman tumbuh hanya
  saat ganti hari, bila kelembapan dalam zona idealnya. Kelembapan 0% atau 100%
  selama 2 hari = layu; klik untuk mencabut.
- **Toko benih:** tombol **Beli Benih** — 5 jenis benih dengan harga dan musim
  ideal berbeda. Tanam di musim ideal: bonus harga +15%.
- **Bantuan:** tekan `H`.

Lima tanaman: Reedgrass (cepat, segala musim), Mudbean, Saltbloom, Tidefruit,
dan Emberroot — masing-masing dengan jadwal panen, zona kelembapan, dan musim
ideal sendiri. Empat musim × 10 hari = 40 hari per siklus.

## Teknis

- Murni canvas + JavaScript sendiri, tanpa library eksternal, tanpa network,
  tanpa font remote. Semua gambar prosedural di canvas.
- Deterministik: RNG mulberry32 seed tetap `20261201`, tanpa `Math.random()`.
- Buka `game/index.html` lewat server statis apa pun dan mainkan di desktop Chrome.
- `main.ts` (Node 22+, standard library saja) menyalin `game/` dan `screenshots/`
  ke `/output` (atau `$MAKEFUN_OUTPUT_DIR`) dan menulis `dossier.json`.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
