# 🪐 Tata Surya 3D

Animasi tata surya 3D interaktif di browser, dibuat dengan [three.js](https://threejs.org/).

**▶ Demo:** https://farel75.github.io/animasi-tata-surya/

![Tampilan utama tata surya 3D](assets/screenshots/01-tampilan-utama.jpg)

## Galeri
| | |
|---|---|
| ![Saturnus dan cincinnya](assets/screenshots/02-saturnus.jpg) | ![Jupiter dengan Bintik Merah Besar](assets/screenshots/03-jupiter.jpg) |
| **Saturnus** dan cincinnya | **Jupiter** dan sabuk asteroid |
| ![Bumi dan Bulan](assets/screenshots/04-bumi-bulan.jpg) | ![Pluto dan Charon](assets/screenshots/05-pluto-charon.jpg) |
| **Bumi** dan Bulan | **Pluto** dan Charon |

## Fitur
- Matahari bercahaya, 8 planet dengan tekstur prosedural (digambar dengan kode, tanpa file gambar)
- Revolusi & rotasi planet, kemiringan sumbu, Bulan mengelilingi Bumi
- Planet kerdil Pluto dengan orbit miring 17° (garis ungu) dan bulannya, Charon
- Cincin Saturnus & Uranus, sabuk asteroid, latar ribuan bintang
- Klik planet / nama planet → kamera terbang mendekat dan menampilkan info (diameter, jarak, revolusi, satelit)
- Kontrol: jeda, kecepatan 0–5×, tampil/sembunyi orbit & nama, reset kamera
- Responsif untuk desktop dan HP

> Ukuran dan jarak planet diskalakan agar semua terlihat dalam satu layar (bukan skala sebenarnya).

## Cara menjalankan di komputer
Karena memakai ES module, buka lewat server lokal:

```bash
python -m http.server 8000
```

lalu buka http://localhost:8000

## Kontrol
| Aksi | Cara |
|---|---|
| Putar kamera | Seret mouse / satu jari |
| Zoom | Scroll / cubit dua jari |
| Geser | Klik kanan + seret |
| Info planet | Klik planet atau namanya |
