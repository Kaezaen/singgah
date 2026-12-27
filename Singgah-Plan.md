# Singgah • Sumatera Barat

Rencana produk dan panduan kerja Codex · Revisi 02 · 20 Desember 2026

**Janji produk** — Pengunjung bisa memilih satu tempat yang ingin ia kunjungi, memahami daya tariknya, lalu menyimpan atau membuka petunjuk arah. Ia boleh langsung mengetik nama tempat atau sekadar melihat-lihat peta.

## Keputusan Adit

| Aspek | Keputusan | Implikasi untuk desain |
| --- | --- | --- |
| Nama | **Singgah** | Pakai nama ini pada antarmuka dan dokumentasi. Ketersediaan domain dan merek belum diperiksa. |
| Peta | **Ilustrasi yang disederhanakan seperti mockup Singgah** | Gambar garis pantai dan gugus pulau secara bebas agar mudah dibaca. Pertahankan arah relatif daerah dan beri ruang untuk miniatur. |
| Gerak | **Hanya saat pengunjung berinteraksi** | Saat dibuka, peta diam tanpa tempat terpilih. Awan, kapal, burung, dan air tetap diam saat menunggu. |

### Usulan implementasi

Pengunjung bisa mencoba web responsif berbahasa Indonesia tanpa akun. Gunakan bahasa Inggris untuk kode, dokumentasi teknis, dan commit. Gunakan bahasa Indonesia untuk diskusi dan penjelasan ke Adit.

## 1. Adegan pertama

Bayangkan seseorang baru tiba di Bukittinggi. Ia membuka Singgah dan mengenali menara putih dengan atap gonjong. Saat disentuh, jarum jam bergerak sebentar. Peta bergeser secukupnya agar menara tetap terlihat. Kartu bertuliskan **Jam Gadang · Kota Bukittinggi** muncul dengan alasan singkat untuk berkunjung.

> Mau mulai jalan kaki dari pusat Bukittinggi? Coba temukan angka empat di muka jam ini. Bentuknya mungkin berbeda dari yang kamu bayangkan.

Gunakan cerita pendek ini setelah editor memeriksa detail visual menara. Kartu punya aksi **Lihat detail** dan **Simpan**. Halaman lengkap berisi foto asli berizin, gambaran pengalaman, informasi praktis yang bersumber, dan **Buka rute** jika titik masuk telah diverifikasi. Pengunjung kembali ke posisi peta sebelumnya tanpa kehilangan hasil pencarian.

| Kondisi | Perilaku yang diinginkan |
| --- | --- |
| Baru membuka | Peta sudah terlihat. Ada pencarian “Mau singgah ke mana?”, pilihan Peta / Daftar, dan akses ke Simpanan. Tidak ada intro wajib. |
| Mengetik “Agam” | Daftar dan peta memakai hasil yang sama. Jika kosong, tawarkan hapus filter. |
| Memilih tempat | Hanya satu tempat aktif. Judul dan aksi muncul segera, walaupun animasi belum selesai. |
| Menutup | Tombol kembali, Escape, dan tombol tutup memulihkan pilihan sebelumnya dengan fokus yang wajar. |
| Koneksi buruk | Nama tempat dan tautan ke detail tersedia walau ilustrasi gagal. Tampilkan opsi muat ulang peta. |

## 2. Peta yang terasa hidup

Mockup Singgah menunjukkan tampilan **setelah Jam Gadang dipilih**. Saat pertama dibuka, pengunjung melihat seluruh peta, miniatur, nama tempat, dan kontrol. Tandai objek yang bisa dipilih dengan bentuk label, bayangan tetap, dan garis fokus yang jelas. Pertahankan warna cerah dan karakter ramah dari acuan EduSolo. Buat semua ilustrasi secara orisinal.

**Tiga tingkat tampilan dalam satu peta**

1. **Provinsi** · Lima penanda utama. Daratan Sumatra di kanan, Samudra Hindia dan gugus Mentawai di kiri. Sebarkan ruang untuk label dan tampilkan keterangan “Peta ilustrasi · Tidak berskala”. Utara di atas. Tinjau siluet dan posisi relatif sebelum rilis.
2. **Kawasan** · Saat diperbesar, tampilkan tempat lain di kawasan itu. Jika ruang sempit, gabungkan tempat yang berdekatan menjadi satu tombol berisi jumlah. Ketukan memperbesar area atau membuka daftar jika sudah pada batas zoom.
3. **Tempat** · Tunjukkan miniatur terpilih dengan lingkaran emas dan label gelap. Nama, wilayah, satu cerita, Simpan, dan Lihat detail tampil dalam panel. Panel tidak menutup landmark aktif. Tombol “Lihat seluruh peta” tersedia setiap saat.

### Lima titik awal untuk menguji gaya

| Objek | Jenis dan wilayah | Animasi khas sekali putar | Isi yang perlu dibuktikan |
| --- | --- | --- | --- |
| [Jam Gadang](https://www.indonesia.travel/id/id/destination/sumatra/west-sumatra/jam-gadang) | Tempat · Bukittinggi | Jarum bergeser lalu kembali, detail angka IIII di kartu | Kartu menyingkap jawaban saat “Lihat petunjuk” ditekan. Periksa bentuk jam dan atap. |
| [Danau Maninjau](https://sumbarprov.go.id/home/news/11032-danau-maninjau) | Kawasan · Agam | Dua riak menyebar dari perahu | Pilih titik pandang atau akses spesifik sebelum menawarkan rute. |
| [Istano Basa Pagaruyung](https://sumbarprov.go.id/home/news/323-istano-basa-pagaruyung) | Tempat · Tanah Datar | Kilau tipis mengikuti garis gonjong | Cek tampak bangunan, pintu pengunjung, dan ketentuan masuk. |
| [Pantai Air Manis](https://www.indonesia.travel/id/id/travel-ideas/heritage/wisata-one-day-trip-di-kota-padang-yuk-coba) | Tempat · Padang | Buih maju dan surut di tepi pasir | Ceritakan Malin Kundang sebagai legenda. Cek akses ke pantai. |
| [Kepulauan Mentawai](https://www.indonesia.travel/id/id/travel-ideas/marine/guide-to-planning-a-trip-to-the-mentawai-islands-indonesias-surf-paradise) | Kawasan · Kepulauan Mentawai | Gelombang menggulung di dekat peselancar | Buka pilihan pulau atau tujuan spesifik. Jangan mengarahkan pengguna ke titik tengah kepulauan. |

Tautan di atas menjadi bahan awal untuk nama, wilayah, dan cerita. Masing-masing masih perlu pemeriksaan editorial untuk informasi kunjungan. Pada demonstrasi pertama, tampilkan Jam Gadang, Danau Maninjau, dan Pantai Air Manis. Uji tiga siluet yang berbeda dulu. Tambahkan istana dan Mentawai setelah interaksi nyaman. Target beta yang diusulkan adalah 12 tempat individual terverifikasi, dengan kawasan dihitung terpisah.

### Panduan gambar dan gerak

- Warna awal berupa biru tua `#13265B` untuk teks, biru `#0056C9` untuk kontrol, kuning `#FFCA28` dengan teks biru tua untuk aksi utama, putih hangat `#FFFCF5` untuk label, laut toska dan hijau sawah untuk lingkungan. Uji kontras di atas ilustrasi yang paling ramai. Pilih satu sans membulat yang jelas untuk nama panjang.
- Siapkan latar tanpa penanda, lapisan atmosfer, berkas miniatur mandiri, label HTML, serta ilustrasi kartu terpisah. Pisahkan jarum, riak, atau buih sebagai grup SVG. Pertahankan satu arah cahaya, sudut pandang tiga perempat, dan bayangan pendek yang sama. Simpan berkas sumber, ukuran ekspor, asal, lisensi, dan atribusi. Mockup hanya acuan komposisi.
- Rancang kanvas logis 1600 × 1000. Gunakan titik tengah bawah miniatur sebagai jangkar. Posisi layar mengikuti satu transformasi bersama. Jaga ukuran teks dan target sentuh saat diperbesar. Atur batas geser untuk mencegah peta hilang. Tata ulang label saat ukuran berubah.
- Ketuk → umpan balik dalam 100 ms → fokus kamera sekitar 350–500 ms bersamaan dengan panel 180–240 ms → animasi khas selesai dalam 900 ms. Angka ini sasaran desain. Jika pengguna mengetuk tempat lain, batalkan gerakan lama. Sesudah respons selesai, seluruh tampilan diam kembali.
- **HP** · Beri ruang bagi pencarian dan tombol Peta / Daftar. Mulai pada tampilan yang memperlihatkan daratan dan Mentawai. Jika label bertabrakan, ringkas penanda dan sediakan daftar yang setara. Panel bawah awal maksimal sekitar 40% tinggi, bisa dibuka penuh dan ditutup dengan tombol. Jaga area aman layar. Uji pada lebar 360 dan 390 piksel.
- **Desktop** · Panel di kanan, lebar 340–400 piksel. Pusatkan pilihan di ruang yang tersisa. Sediakan tambah, kurang, dan atur ulang. Arahkan fokus dengan keyboard. Semua tindakan tersedia tanpa hover, gestur khusus, atau suara.
- Saat pengunjung mengurangi gerakan, langsung ubah pilihan dan posisi, matikan gerak kamera dan animasi dekoratif. Tampilkan petunjuk angka jam dalam teks agar tetap bisa dinikmati.

### Aturan interaksi untuk pengembang dan penguji

| Pemicu | Respons yang terlihat | Kapan berhenti |
| --- | --- | --- |
| Buka, muat ulang, atau kembali ke tab | Tampilkan peta langsung. Jika URL menunjuk satu tempat, tampilkan kondisi akhir tanpa memutar ulang animasi. | Sejak tampilan pertama |
| Arahkan kursor atau pindah fokus | Ubah warna atau garis tepi secara instan. | Tanpa gerak |
| Ketuk, klik, tekan Enter atau Spasi pada miniatur | Pilih tempat, tampilkan kartu, jalankan satu gerakan khas. Objek lain tetap diam. | Dalam 900 ms, pilihan tetap ditandai |
| Geser atau perbesar peta | Ikuti gestur. Tombol tambah, kurang, dan reset mengubah kamera. | Saat gestur atau transisi kontrol selesai |
| Pilih tempat lain atau tutup panel | Batalkan gerakan sebelumnya. Tampilkan pilihan terakhir atau pulihkan posisi awal. | Setelah transisi terakhir selesai |
| Aktifkan pengurangan gerak | Beri respons visual langsung pada pilihan, kamera, dan panel. | Tanpa animasi |

**Uji diam** · Buka peta dan tunggu 10 detik tanpa menyentuh apa pun. Pilih Jam Gadang, tunggu respons selesai, lalu amati 10 detik lagi. Dalam kedua rentang ini, posisi kamera, kapal, awan, air, jarum jam dan label harus tetap. Periksa juga bahwa tidak ada animasi CSS, SVG, atau pembaruan gambar berulang yang masih aktif. Ulangi dengan keyboard dan mode minim gerak.

## 3. Arsitektur yang disarankan

| Bagian | Pilihan dan alasan |
| --- | --- |
| Web | [Astro](https://docs.astro.build/en/concepts/islands/) + React + TypeScript strict. Bangun halaman destinasi sebagai HTML statis. Satukan peta, pencarian, daftar, dan panel di satu komponen React interaktif. |
| Peta | SVG berlapis dengan [d3-zoom](https://d3js.org/d3-zoom) untuk geser dan perbesar. Latar detail boleh berupa WebP responsif yang diregistrasikan ke bidang gambar yang sama. HTML untuk nama dan tombol. |
| Gerakan | [Motion for React](https://motion.dev/docs/react-use-reduced-motion) dan CSS. d3-zoom satu-satunya pemilik posisi kamera. Motion menangani panel dan bagian dalam miniatur. |
| Konten | [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/) dengan skema validasi dan berkas lokal per objek. Simpan ID favorit pada perangkat. Mulai dengan Git dan pnpm. |
| Verifikasi | Vitest untuk data dan koordinat. Playwright untuk alur klik, sentuh, keyboard, muat ulang dan navigasi kembali. Preview statis bisa memakai Vercel saat siap. |

**Alasan pemilihan** — Tantangan utama ada pada ilustrasi, rasa saat mengetuk, dan kualitas informasi. MVP tidak butuh server akun, mesin rute, maupun dunia 3D. Untuk penambahan provinsi, pisahkan konfigurasi latar dan daftar jangkar setiap provinsi dari komponen peta. Pertimbangkan CMS ketika editor perlu memperbarui konten tanpa Git. Pertimbangkan PostgreSQL dan PostGIS saat pencarian radius atau jarak nyata diperlukan.

### Struktur data dan rute

- `/sumatera-barat/` untuk peta dan daftar, `/sumatera-barat/tempat/jam-gadang/` untuk halaman mandiri dan `/sumatera-barat/kawasan/mentawai/` untuk kawasan. Berbagi memakai URL halaman kanonis. Tautan “Lihat di peta” dapat membawa ID yang dipilih.
- `province` menyimpan ID, slug, nama, aset latar, dan ukuran kanvas. `entry` menyimpan ID stabil, slug unik dalam provinsi, jenis place atau area, relasi kawasan, nama, wilayah, kategori, cerita singkat, isi detail, status, kredit, dan sumber. `anchor` menghubungkan ID entri dengan x, y, tingkat tampil, dan aset. Satu tempat bisa punya beberapa gambar untuk skala berbeda.
- Pisahkan koordinat gambar dari lintang dan bujur pintu masuk. Buat [tautan Google Maps](https://developers.google.com/maps/documentation/urls/get-started) melalui URLSearchParams dengan basis `https://www.google.com/maps/dir/`, parameter `api=1` dan `destination=lat,lng` hanya untuk tempat yang aksesnya sudah dicek. Aplikasi tidak perlu meminta lokasi saat dibuka.
- Jam operasional, harga, fasilitas, aksesibilitas, dan titik masuk bersifat opsional. Simpan nilai, sumber, tanggal cek dan tanggal peninjauan per data. Jika informasi kedaluwarsa, tampilkan ajakan cek ke pengelola. Data kosong tidak berarti gratis atau buka 24 jam. Tidak ada rute jika koordinat akses belum jelas.
- Alur editor berupa draf → cek dengan sumber tepercaya atau pengelola → cek izin aset dan tampilan → terbit. Tinjau ulang saat ada laporan, perubahan operasional, atau tenggat pemeriksaan. Pisahkan demonstrasi dari data publik. Periksa pula entri yang ikut dikirim dalam berkas JavaScript.

## 4. Urutan kerja dan syarat lanjut

| Fase | Hasil yang bisa dilihat | Syarat lanjut |
| --- | --- | --- |
| 00 · Arah desain | Sketsa HP dan desktop, daftar aset, catatan risiko | Posisi awal, keadaan terpilih, dan cara kembali bisa dijelaskan. Tidak ada kode aplikasi pada tahap ini. |
| 01 · Fondasi | Konten tiga contoh, daftar, halaman detail, struktur proyek dan pemeriksaan otomatis | Build berhasil, slug ganda ditolak, detail bisa dibaca tanpa JavaScript. |
| 02 · Demo peta | Satu peta, tiga miniatur orisinal, geser, perbesar, pilih, tutup | Ketiga titik bisa diakses di HP dan desktop. Tidak ada label bertumpuk atau titik bergeser dari gambar saat zoom. |
| 03 · Interaksi khas | Animasi per objek, petunjuk angka empat, panel responsif | Ketuk cepat di beberapa tempat tetap membuka pilihan terakhir. Mode minim gerak berfungsi. |
| 04 · Alur kunjungan | Lima objek awal, pencarian, kategori, simpanan lokal, tautan, rute terverifikasi | Hasil peta dan daftar sama, kembali memulihkan konteks, kehilangan akses penyimpanan tidak mematikan aplikasi. |
| 05 · Beta konten | Target 12 tempat dan halaman kawasan yang terhubung, sumber, foto, kredit | Setiap informasi publik bisa dilacak. Draf disaring. Jika data belum cukup, laporkan kekurangan dan tunda klaim siap rilis. |
| 06 · Uji publik | Laporan uji, perbaikan, panduan preview dan rilis | Tidak ada masalah kritis terbuka. Pemilik memutuskan publikasi setelah melihat evidence dan status konten. |

### Tes sebelum memperbanyak ilustrasi

Setelah fase 03, minta lima calon pengguna mencoba di HP, termasuk orang yang jarang menggunakan peta digital. Berikan tugas “Temukan Jam Gadang, lihat ceritanya, lalu cari pantai tanpa memuat ulang halaman.” Hindari menunjukkan tombol yang harus ditekan. Catat lama pengerjaan, salah ketuk, dan hal yang dikira bisa diklik. Target awal empat dari lima orang berhasil tanpa bantuan. Ini ambang keputusan desain awal, bukan kesimpulan statistik.

Setelah fase 04, uji tugas kedua “Simpan satu tempat, muat ulang, lalu bagikan ke teman.” Pastikan sumber dan tanggal cek mudah ditemukan. Uji tanpa mouse, saat gambar gagal, dengan teks diperbesar, dan pada koneksi seluler lambat. Mulai dengan anggaran transfer awal 1,5 MB pada HP termasuk gambar tampilan pertama, ukur dengan cache kosong, lalu jelaskan jika harus direvisi. Muat gambar detail saat dibutuhkan.

**Setelah beta** · Prioritaskan perbaikan berdasarkan titik pengunjung tersendat. Ide lanjutan meliputi koleksi perjalanan satu hari, cerita audio dari warga setempat, versi Inggris, dan lebih banyak daerah. Perluasan ke provinsi kedua layak dicoba saat tim mampu menjaga informasi provinsi pertama tetap mutakhir. Tunda ulasan terbuka, login, AI, pemesanan, dan sinkronisasi lintas perangkat sampai ada kebutuhan yang jelas.

## 5. Cara mulai bersama Codex

Letakkan dokumen ini dan panduan prompt di folder proyek. Sertakan gambar konsep Singgah jika tersedia. Jalankan fase 00, baca hasilnya, lalu lanjutkan satu fase per sesi. Tiga keputusan pada bagian awal sudah disetujui. Pilihan teknis dan target jumlah tempat masih berupa usulan. Catat revisi keputusan supaya sesi berikutnya konsisten. Keberhasilan tahap pertama diukur dari kenyamanan menjelajah dan menemukan satu tempat.
