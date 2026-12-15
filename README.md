# Pasar Senja — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Arifpratama19/best-spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Arifpratama19/best-spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Game cari perbedaan dua gambar bertema senja Indonesia. Dua panel nyaris
identik berdampingan — temukan semua perbedaannya sebelum waktu habis.
Semua scene digambar prosedural dengan canvas (tanpa gambar stok, tanpa
emoji, tanpa network), dan semua suara dibuat prosedural dengan WebAudio.

## 6 Level, 43 Perbedaan

1. **Pasar Malam** — tenda, lampu gantung, gerobak bakso, balon, kucing.
2. **Pelabuhan Sampan** — perahu sampan, Jembatan Barelang, jaring, pelampung.
3. **Warung Santan** — mesin peras santan, karung beras, timbangan, papan harga.
4. **Pantai Senja** — pohon kelapa, payung pantai, perahu, bintang laut.
5. **Bengkel Kampung** — motor, rambu jalan, rumah warga, tumpukan ban.
6. **Taman Kota** — air mancur, kupu-kupu, layangan, jam taman, bebek.

Setiap level punya 6–8 perbedaan adil tapi menantang, dengan tipe bervariasi:
warna berubah, elemen hilang, elemen tambahan, ukuran berubah, posisi
bergeser, dan angka/tulisan berubah.

## Fitur

- Klik perbedaan di panel mana pun; marker lingkaran beranimasi muncul di
  **kedua** panel, lengkap dengan bunyi chime dan ledakan confetti kecil.
- Klik salah: tanda X, penalti −50 skor dan −5 detik, combo putus, layar goyang.
- Counter "Sisa N perbedaan" besar di tengah HUD + titik progres di bawah.
- Timer per level dengan bar waktu dan bunyi tick di 10 detik terakhir.
- Skor + combo streak: klik benar beruntun menaikkan pengali sampai x4.
- Hint terbatas (3 per level): satu perbedaan berdenyut kuning, skor −150.
- Bintang 1–3 per level dari kecepatan, kesalahan, dan pemakaian hint;
  bonus waktu ditambahkan ke skor.
- Progres level terkunci/terbuka + skor terbaik tersimpan (localStorage,
  game tetap jalan tanpanya).
- Layar judul, cara main, pilih level dengan thumbnail scene asli, jeda,
  menang (confetti + bintang), kalah (waktu habis + daftar yang terlewat),
  ulangi, dan level berikutnya.
- Suara WebAudio prosedural (benar/salah/hint/menang/klik) + tombol mute.
- Keyboard: `H` hint, `P` jeda, `R` ulangi, `Esc` menu, `M` mute.
- Responsif 1280×720, semua file lokal di `game/`, nol network request.

## Cara Main

Buka `game/index.html` di browser. Klik **Mulai Main**, lalu klik setiap
perbedaan yang kamu temukan — di Gambar A atau Gambar B, sama saja.
Selesaikan semua perbedaan sebelum timer habis untuk membuka level
berikutnya dan mengumpulkan sampai 18 bintang.

## Struktur

- `game/index.html` — shell + CSS
- `game/src/audio.js` — suara WebAudio prosedural
- `game/src/art.js` — library gambar prosedural (elemen scene)
- `game/src/scenes.js` — 6 scene + definisi perbedaan tiap level
- `game/src/main.js` — logika game, HUD, layar, input
- `main.ts` — menyalin `game/` + `screenshots/` ke output dan menulis
  `dossier.json` memakai `vendor/makefun-game.ts`

## Lisensi

MIT — lihat `LICENSE`.
