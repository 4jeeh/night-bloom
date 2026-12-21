<div align="center">

<img src="img/moonflower.svg" width="64" alt="Ikon Night Bloom" />

<h1>Night Bloom</h1>

<p>
  Kartu bunga digital interaktif dengan tiga <em>moonflower</em> 3D prosedural di tepi danau malam, animasi mekar berurutan, dan personalisasi lewat tautan URL.
</p>

<p>
  <a href="index.html"><img src="https://img.shields.io/badge/HTML5-Statis-08192B?style=flat-square&logo=html5&logoColor=white" alt="HTML5 Statis" /></a>
  <a href="css/style.css"><img src="https://img.shields.io/badge/CSS3-Taman_Malam-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3 Taman Malam" /></a>
  <a href="js/moonflower.js"><img src="https://img.shields.io/badge/JavaScript-Vanilla_ES-F7DF1E?style=flat-square&logo=javascript&logoColor=08192B" alt="Vanilla JavaScript" /></a>
  <a href="js/surface.js"><img src="https://img.shields.io/badge/Canvas_2D-Prosedural_3D-F3DEA6?style=flat-square&logoColor=08192B" alt="Canvas 2D Prosedural 3D" /></a>
  <a href="#pengujian"><img src="https://img.shields.io/badge/Tes-4_unit_%2B_Playwright-16A34A?style=flat-square" alt="4 unit test dan Playwright" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lisensi-MIT-15803D?style=flat-square" alt="Lisensi MIT" /></a>
</p>

<p>
  <a href="#membuat-dan-membuka-kiriman">Cara Pakai</a> &middot;
  <a href="#menjalankan-secara-lokal">Jalankan Lokal</a> &middot;
  <a href="#isi-tautan">Isi Tautan</a> &middot;
  <a href="#animasi">Animasi</a> &middot;
  <a href="#pengujian">Pengujian</a> &middot;
  <a href="#kredit">Kredit</a>
</p>

</div>

![Sapaan default di sebelah tiga moonflower putih](img/preview-landing.jpg)

[Layar HP](img/preview-mobile.jpg) · [Taman penuh tanpa kontrol](img/preview-bloom.jpg)

Kirim bunga lewat satu tautan. Penerima melihat sapaan, menyaksikan tiga *moonflower* mekar di tepi danau, lalu membaca pesanmu.

## Membuat dan membuka kiriman

1. Pilih **Kirim bunga**. Isi nama penerima, namamu dan pesan. Semua kolom boleh dikosongkan.
2. Pilih **Pratinjau**, lalu **Lihat bunga mekar** untuk menonton kiriman dari awal. **Edit pesan** mengembalikan draf ke formulir.
3. Gunakan **Salin tautan** atau **Bagikan** jika perangkat mendukungnya. Bila akses papan klip ditolak, salin alamat dari kolom yang muncul.

Saat menonton, gunakan **Jeda**, **Lewati**, atau **Putar lagi**. Ikon empat sudut menyembunyikan semua kontrol. Sentuh taman atau tekan Escape untuk mengembalikannya. Pesan panjang bisa dibuka lewat **Baca lengkap**.

Di perangkat dengan pengurangan gerak aktif, taman langsung mekar dan tombol **Baca pesan** membuka kiriman tanpa animasi. Tidak ada suara, pelacak, akun, atau layanan penyimpan pesan.

## Menjalankan secara lokal

Dari direktori repositori, gunakan server HTTP untuk memuat modul JavaScript.

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

Buka [Night Bloom lokal](http://127.0.0.1:8080/). Alamat lokal hanya bisa dipakai di komputer itu. Untuk berbagi dengan orang lain, buka aplikasi dari alamat hosting yang dapat mereka akses.

Untuk hosting statis seperti GitHub Pages, pertahankan posisi relatif kedua berkas HTML dan direktori `js/`, `css/`, `fonts/`, dan `img/`. Semua aset dimuat secara lokal. Tidak diperlukan bundler atau server aplikasi.

## Isi tautan

| Parameter | Alias lama | Batas |
| --- | --- | --- |
| `to` | `name` | 40 karakter |
| `from` | `sender` | 40 karakter |
| `msg` | `message` | 180 karakter |

Contoh [sapaan personal](http://127.0.0.1:8080/?to=Penerima&from=Pengirim&msg=Terima+kasih+sudah+menemani+malam+ini.) dan [tautan lama yang langsung memutar animasi](http://127.0.0.1:8080/flower.html?name=Penerima&message=Selamat+malam).

Nama dan pesan tersimpan sebagai teks dalam URL. Siapa saja yang memiliki tautan dapat membacanya. Alamat juga dapat tercatat di riwayat peramban dan log hosting. Hindari informasi sensitif. Masukan ditampilkan sebagai teks, termasuk tanda kurung sudut. Formulir meminta koreksi jika isian terlalu panjang. Saat membaca tautan, aplikasi membatasi panjang dan mengabaikan karakter kontrol.

## Animasi

| Detik | Adegan |
| --- | --- |
| 0-2 | Cahaya bulan memperjelas danau dan lereng. |
| 2-4 | Sulur mengikuti kurva Bézier. Daun membuka dari tangkainya. |
| 4-7 | Kuncup memanjang di ujung sulur. |
| 7-10 | Lima lipatan mahkota mengurai bergiliran. Dua kuncup kecil tetap tertutup. |
| 10-12 | Pusat bunga menghangat dan kunang-kunang muncul. |
| 12-15 | Pesan beserta tanda tangan terlihat perlahan. |
| Sesudahnya | Bunga, sulur dan daun bergerak mengikuti angin yang sama. |

![Taman tanpa tulisan dan kontrol](img/preview-bloom.jpg)

### Cara gambar dibentuk

- `js/garden.js` mengatur posisi, waktu dan karakter setiap tanaman. `js/foliage.js` menggambar batang, sulur, dan tulang daun. Satu koordinat ujung batang mengikat tangkai dan bunga.
- `js/moonflower.js` membuat cincin titik dalam ruang 3D. Sudut pilin, jari-jari dan tinggi berubah selama mekar. `js/surface.js` memproyeksikan hasilnya ke Canvas 2D dengan uji kedalaman per piksel. Perhitungan ini memakai CPU. Setelah mahkota terbuka, gambar hanya dipakai ulang untuk ayunan angin.
- `js/night.js` membuat bulan, bintang, dan kunang-kunang dari seed tetap. `js/scene.js` memisahkan langit dari lapisan yang bergerak dan membatasi resolusi kanvas.
- `js/timeline.js` mengelola satu siklus requestAnimationFrame. Target gambar turun dari 60 ke 30 per detik saat diam. Waktu dibekukan saat tab tersembunyi atau dialog terbuka.
- `js/card.js`, `js/editor.js`, dan `js/main.js` menangani parameter, draf, berbagi dan kontrol HTML. `css/style.css` adalah satu-satunya sumber gaya.

## Pengujian

Gunakan Node.js 22.13+ atau versi LTS lebih baru, Python 3 dan Google Chrome. Dependensi npm hanya untuk pengembangan.

```powershell
npm.cmd ci
npm.cmd run lint
npm.cmd test
npm.cmd run test:browser
```

Playwright memulai server sementara di port 8139. Rangkaian tes meliputi jeda, putar ulang, perubahan orientasi, gerak terbatas, masukan panjang, karakter khusus, pratinjau, salin dan pengiriman data ke Web Share. Tes berbagi memakai pengganti API sehingga tidak mengirim apa pun keluar.

## Kredit

- Ilustrasi danau di `img/lake.webp` dibuat khusus untuk proyek ini dengan OpenAI ImageGen. Bulan, tanaman, dan kunang-kunang digambar lewat kode.
- Bentuk daun hati dan mahkota corong mengacu pada deskripsi [Ipomoea alba dari NParks](https://www.nparks.gov.sg/florafaunaweb/flora/8/0/8016).
- Cormorant Garamond dan DM Sans disertakan melalui Fontsource dengan lisensi SIL Open Font License. Lihat [lisensi Cormorant](fonts/cormorant-garamond-LICENSE.txt) dan [lisensi DM Sans](fonts/dm-sans-LICENSE.txt).
- Kode menggunakan [lisensi MIT](LICENSE).
