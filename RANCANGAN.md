# Rancangan Web Portofolio · "Kota Digital Zuhri" (awalnya "Kampung Digital Zuhri")

Domain: **syaifuddinzuhri.my.id** · Hosting: Hostinger · Versi rancangan: 20 Des 2026

Referensi gaya: alenovan.my.id ("Desa Portfolio": Three.js murni, jalan kaki keliling desa, mini-game mancing/penalti/bintang).
Versi ini dibuat **lebih lengkap dan berbeda gaya**: kota kecil, pengunjung naik motor, dan mini-game diambil dari produk sendiri.

---

## 1. Konsep

Pengunjung datang ke sebuah kampung kecil low-poly yang cerah. Setiap bangunan adalah karya atau bagian dari diri Zuhri.
Tahap pertama hanya **zona RuangMS** yang terisi penuh. Zona lain sudah ada di peta tetapi masih berupa
**"Segera dibuka"** (dipagari, ada papan dan tukang yang sedang bekerja), jadi kampung terasa hidup dan bisa ditambah nanti.

- **Rasa:** hangat, lucu, rapi. Bukan kartun anak-anak dan bukan teknologi dingin.
- **Kalimat pembuka:** "Selamat datang di kampungku. Naik motornya, keliling, dan lihat apa saja yang sudah kubangun."
- **Tujuan:** pengunjung (calon klien sekolah, rekan, perekrut) paham karya Zuhri dalam ±2 menit bermain, lalu menghubungi lewat WhatsApp.

## 2. Peta kampung

```
                    ┌──────────────── BUKIT ────────────────┐
                    │      [Menara Skill]  (segera)         │
                    │                                       │
   [Rumah Zuhri]────┼──── JALAN UTAMA ────┬──── [Gedung Sekolah RuangMS] ★ fase 1
   (Tentang, segera)│                     │      ├ Ruang TU      → MS SATRIA
                    │      ALUN-ALUN      │      ├ Gerbang       → MS SIAGA
   [Kantor Karier]──┤   (titik mulai,     │      ├ Loket Bayar   → MS SAKTI
   (segera)         │   papan petunjuk,   │      └ Lab Komputer  → MS Smart Test
                    │   papan skor)       │
                    │                     └──── [Taman Proyek] (proyek lain, segera)
                    │
                    └──── [Dermaga & Warung Kopi] → Kontak / WhatsApp
```

- **Alun-alun** = titik mulai: papan petunjuk arah, papan skor mini-game, dan tukang parkir yang menyapa (tutorial).
- **Jalan utama** melingkar, jadi tidak ada jalan buntu. Pengunjung yang tersesat tinggal ikut panah di jalan.
- Peta mini di pojok layar, dengan ikon zona dan posisi motor.

## 3. Zona RuangMS (isi fase 1)

Gedung sekolah dua lantai dengan papan nama **RuangMS** dan logo pojok ruang. Di depannya ada lapangan dan tiang bendera.
Masuk area halaman memicu kamera sinematik singkat (±2 dtk) yang menyorot gedung, lalu muncul panel ringkas:

> **RuangMS**: empat aplikasi sekolah, satu sumber data. Isi sekali, langsung nyambung ke semua.
> Dipakai setiap hari di banyak sekolah.

Di halaman ada 4 titik interaksi (lingkaran bercahaya dengan warna aplikasi). Tekan **E** atau ✋ untuk membuka.

| Titik | Aplikasi | Tokoh (NPC) | Panel info | Mini-game |
|---|---|---|---|---|
| Ruang TU | **MS SATRIA** (oranye) | Bu TU | Data induk siswa, surat bernomor otomatis, PDF siap cetak, sumber data untuk 3 aplikasi lain | **Arsip Kilat**: surat jatuh dari printer, geser ke map yang benar (SK, Keterangan, Undangan) dalam 30 dtk |
| Gerbang sekolah | **MS SIAGA** (teal) | Pak Satpam | Absen wajah di tablet, tolak foto/layar HP, rekap Jumat ke WhatsApp orang tua, laporan per kelas/guru | **Absen Pagi**: siswa berlarian ke gerbang; arahkan bingkai kamera ke wajah sebelum bel 07.00 |
| Loket bayar | **MS SAKTI** (merah-emas) | Bu Bendahara | Tagihan SPP, kuitansi, tabungan siswa, kas dan bank sekolah | **Celengan**: tangkap koin yang jatuh dengan celengan, hindari "tagihan ganda" |
| Lab komputer | **MS Smart Test** (hijau) | Pak Pengawas | Ujian terkunci, catat pindah tab, aplikasi Android, hasil langsung | **Ujian 10 Detik**: 5 soal kilat; kalau pengunjung pindah tab saat main, skor terkunci (memperagakan fitur aslinya) |

Setiap panel info berisi:
- 1 kalimat inti + 3–4 poin fitur (dari daftar fitur resmi di ms-profile)
- 1–3 tangkapan layar yang sudah disamarkan (tanpa data siswa asli)
- tombol **"Lihat video"** (klip Story RuangMSDub) dan **"Tanya lewat WhatsApp"**
- lencana yang didapat setelah panel dibaca atau mini-game dimainkan

Selesai mengunjungi 4 titik → **Kepala Sekolah** keluar dari gedung, memberi lencana "Satu Sumber Data", dan
animasi 4 garis cahaya menyambungkan keempat ruangan ke titik emas di tengah lapangan (sama dengan cerita video).

## 4. Zona lain (fase berikutnya, isi menyusul)

| Zona | Isi nanti | Tampilan sementara |
|---|---|---|
| Rumah Zuhri | Tentang aku, foto, cerita singkat | Pintu tertutup, papan "Segera dibuka" |
| Kantor Karier | Riwayat kerja (diisi user) sebagai lorong waktu | Dipagari, ada tukang |
| Menara Skill | Keahlian (diisi user) sebagai lantai-lantai menara | Perancah bangunan |
| Taman Proyek | Proyek selain RuangMS | Taman kosong dengan bibit |
| Dermaga & Warung | Kontak: WhatsApp, email, LinkedIn, GitHub | **Aktif sejak fase 1** (tombol WhatsApp) |

## 5. Kontrol dan alur pengunjung

| | Laptop | HP |
|---|---|---|
| Jalan/naik motor | WASD / panah | Joystick kiri |
| Ngebut | Shift | Joystick didorong penuh |
| Interaksi | E | Tombol ✋ |
| Klakson (iseng) | H | Tombol 📯 |
| Peta | M | Ketuk peta mini |
| Tutup panel | Esc | ✕ |

Alur:
1. **Layar muka** (≤2 dtk dimuat): judul, tombol **"Main sekarang"** dan **"Mode biasa"**, saklar suara.
2. **Intro 6 dtk** (bisa dilewati): kamera terbang dari langit ke alun-alun, motor parkir, tukang parkir menyapa.
3. **Tutorial ringan** lewat dialog tukang parkir: cara jalan, interaksi, dan "coba ke gedung sekolah".
4. Bebas menjelajah. Panah di jalan dan peta mini mengarah ke zona yang belum dikunjungi.
5. Tombol **WhatsApp** selalu ada di pojok kanan atas.

**Mode biasa:** halaman satu kolom (HTML biasa) dengan isi yang sama, untuk perekrut, HP lemah, dan mesin pencari.
Diaktifkan otomatis kalau WebGL tidak tersedia atau perangkat terlalu lambat (FPS < 25 selama 3 dtk; pengunjung ditawari dulu).

## 6. Gaya visual dan suara

- **Low-poly berwarna lembut**, langit gradien, bayangan halus, sedikit bloom pada lampu dan titik interaksi.
- **Siang–sore–malam mengikuti jam pengunjung**: malam hari lampu jalan dan jendela menyala, ada kunang-kunang.
- Palet dasar: hijau rumput `#7BC67E`, jalan `#E8DCC4`, atap terakota `#E07A4F`, langit `#8FD3FF`; aksen RuangMS biru `#2563EB` → cyan `#06B6D4`, emas `#FACC15`.
- Huruf: **Plus Jakarta Sans** (sama dengan RuangMS) untuk UI; panel memakai kartu putih bergaris tebal seperti di video RuangMSDub.
- Maskot "Mas Ruang" dari video bisa muncul sebagai tokoh di zona RuangMS.
- **Suara:** musik latar ringan bertempo santai (bisa dimatikan), suara motor yang naik-turun mengikuti kecepatan, langkah, ambience burung/jangkrik (malam), dan SFX UI (pop, ding, koin) yang dibuat sintetis seperti SFX RuangMS.

## 7. Teknologi

| Bagian | Pilihan |
|---|---|
| Dasar | **Vite + React + TypeScript** |
| 3D | **React Three Fiber** + **drei** (Three.js) |
| Fisika | **@react-three/rapier** (motor, tabrakan, bola) |
| Efek | **@react-three/postprocessing** (bloom, vignette), **GSAP** untuk kamera sinematik |
| Status game | **zustand** (lencana, skor, zona terbuka; disimpan di localStorage) |
| Suara | **Howler.js** |
| Model | Blender → **.glb** terkompresi (Draco/meshopt), sebagian dibuat dari kode; aset gratis CC0 (Kenney, Quaternius) untuk pohon/kendaraan |
| Isi | `src/konten/*.json` atau Markdown: proyek, karier, skill, kontak. Tambah isi tanpa menyentuh kode 3D |
| Hosting | `npm run build` → folder statis `dist/` → `public_html` di Hostinger |

Struktur folder:
```
portfolio-zuhri/
  src/
    dunia/        peta, jalan, langit, siang-malam, bangunan per zona
    pemain/       motor, kontrol keyboard/joystick, kamera
    zona/ruangms/ gedung, 4 titik interaksi, NPC
    minigame/     arsip-kilat, absen-pagi, celengan, ujian-10-detik
    ui/           layar muka, panel info, dialog, peta mini, lencana
    konten/       ruangms.json, karier.json, skill.json, kontak.json
    suara/
  public/model/   .glb
  public/img/     tangkapan layar tersamar
```

## 8. Target performa

- Unduhan awal ≤ 3 MB, siap main ≤ 3 dtk di 4G. Model dan suara zona dimuat saat didekati.
- 60 fps di laptop, ≥ 30 fps di HP kelas menengah. Bayangan dan bloom diturunkan otomatis di HP.
- Situs tetap jalan tanpa suara. Teks bisa dibaca di layar 360 px.
- SEO: judul, deskripsi, dan Open Graph (gambar pratinjau kampung) untuk dibagikan di WhatsApp.

## 9. Tahapan kerja

| Fase | Isi | Hasil |
|---|---|---|
| 0 | Proyek Vite + R3F, motor bisa jalan di tanah datar, deploy ke domain | Situs hidup di syaifuddinzuhri.my.id |
| 1 | Peta kampung, alun-alun, jalan, langit siang-malam, peta mini | Bisa keliling |
| 2 | **Zona RuangMS**: gedung, 4 titik, panel info, NPC, lencana | Isi utama selesai |
| 3 | 4 mini-game RuangMS + papan skor | Bagian "main" |
| 4 | Mode biasa, suara, optimasi HP, Open Graph | Siap dibagikan |
| 5 | Zona Rumah, Karier, Skill, Taman Proyek (setelah isinya dari user) | Kampung lengkap |

### Progres

- **20 Des 2026 · Fase 0 (versi awal):** Vite + React + TS + R3F, motor sederhana, kampung datar. Diganti oleh versi di bawah.
- **20 Des 2026 · Rombak "full 3D" atas permintaan pemilik:**
  - **Konsep berubah dari kampung jadi kota.** Bundaran dengan tugu dan air mancur, jalan lingkar dalam (r 34) dan luar (r 80), 8 jalan raya, ±70 gedung prosedural (ruko, kantor, apartemen, menara kaca) dengan tekstur fasad dari kode, laut di tepi kota, tanggul, palem, dermaga kayu. Pohon hanya di taman bundaran dan trotoar. Nama **Kota Digital Zuhri** (dikonfirmasi pemilik 20 Des 2026).
  - **Grafis:** cahaya matahari sore dengan bayangan lembut, pantulan lingkungan (IBL dari langit), ambient occlusion (N8AO), bloom untuk lampu, tone mapping ACES, vignette, SMAA. Di HP, AO dan vignette dimatikan dan bayangan diturunkan.
  - **Motor matic 3D:** bodi lengkung dengan cat clearcoat, ban, velg, cakram, spion, knalpot krom, plat nomor. Setang, garpu, dan roda depan ikut berbelok, motor miring saat menikung, standar samping saat parkir.
  - **Tokoh bersendi:** duduk di motor, **F** untuk turun (animasi turun ke sisi kiri) lalu jalan, **Shift** lari, **Spasi** lompat, **F** di dekat motor untuk naik lagi. Helm hanya dipakai saat naik motor.
  - **Lalu lintas:** 22 mobil (sedan dan angkot) di kedua jalan lingkar, berhenti kalau pemain di depannya, dan bisa ditabrak.
  - **Zona:** Gedung Sekolah RuangMS (2 lantai, selasar, lapangan basket, bendera berkibar, gerbang, 4 titik cahaya aplikasi), Dermaga & Warung Kopi (warung, meja payung, dermaga, perahu), 4 lokasi proyek "Segera dibuka" (pagar seng, rangka beton, crane berputar).
  - **UI:** halaman pembuka sinematik (kamera udara berputar, judul animasi, tombol Mulai Jelajah, kartu kontrol), transisi kamera terbang ke motor, HUD kaca, speedometer, peta mini yang berputar mengikuti kamera, petunjuk aksi, joystick + tombol HP, suara mesin dan klakson sintetis, kamera bisa diputar dengan diseret.
  - **Mode biasa dihapus** atas permintaan pemilik. Tanpa WebGL, halaman pembuka menampilkan pesan.
- **20 Des 2026 · Fase 2, isi RuangMS:**
  - Kartu sambutan muncul saat mendekati sekolah. 4 petugas (NPC) berdiri di titik cahaya dan melambai saat didekati.
  - Di dekat titik cahaya, tekan **F** (atau tombol ✋ di HP) untuk membuka panel aplikasi: SATRIA, SIAGA, SAKTI, Smart Test. Tiap panel berisi warna aplikasi, 5 fitur, 2 andalan, tampilan layar contoh (data contoh, bukan data siswa asli), dan tombol WhatsApp dengan pesan yang sudah terisi.
  - Titik yang sudah dikunjungi diberi tanda ✓, dan HUD menghitung x/4. Setelah keempatnya dikunjungi, pemain mendapat lencana **Satu Sumber Data** (alur data antar aplikasi), lalu garis cahaya muncul di lapangan.
  - Nama sekolah tertentu tidak ditampilkan (permintaan pemilik). Teksnya cukup "dipakai di banyak sekolah".
- **20 Des 2026 · Rumah Zuhri (didahulukan dari fase 3 atas permintaan pemilik):**
  - Rumah modern 2 lantai (lantai atas menjorok, fasad bilah kayu, panel surya, teras kayu), taman, pagar dengan papan "ZUHRI", meja kerja dengan hologram keahlian, dan tiang penunjuk arah. Tokoh 3D Zuhri berdiri di teras dan melambai saat didekati.
  - 3 titik cahaya membuka panel profil dengan 3 tab: **Tentang Zuhri**, **Keahlian** (6 kelompok: bahasa, frontend, backend, mobile, AI, database & server), dan **Perjalanan** (7 tempat kerja dari LinkedIn dan 2 pendidikan).
  - Isi panel ada di `src/konten/profil.json`, jadi bisa diubah tanpa menyentuh kode 3D. Data sensitif (alamat, tanggal lahir, email pribadi) tidak disimpan.
  - Saat pengunjung mendekati rumah, muncul kartu sambutan.
- **20 Des 2026 · Menara Skill:**
  - Menara kaca segi delapan, 6 lantai yang sedikit memuntir. Urutan dari bawah: Database & server, Bahasa, Backend & API, Frontend, Mobile, AI. Tiap lantai berwarna sesuai kelompoknya, dan nama-nama skill melayang mengitarinya.
  - 6 titik cahaya melengkung di depan menara. Tiap titik membuka panel lantainya: ringkasan, daftar skill, "yang bisa saya buat", "pernah dipakai di", dan tombol WhatsApp. Di sisi panel ada diagram menara untuk pindah lantai (tombol ↑/↓).
  - Lantai yang sudah dikunjungi menyala terang dan tersambung garis cahaya ke titiknya. Kalau keenam lantai sudah dikunjungi, puncak menara memancarkan sinar ke langit.
- **20 Des 2026 · Perbaikan tampilan:** semua tulisan 3D memakai Plus Jakarta Sans (`public/fonts`, lisensi OFL). Papan kontak warung didesain ulang jadi kartu dengan ikon WA, LinkedIn, dan IG, dan papan "Warung Kopi" tidak lagi terpotong atap.
- **20 Des 2026 · Suara di HP:** audio dibuka lewat jalur "playback" (tetap bunyi walau iPhone dalam mode senyap) dan dibangunkan lagi setiap layar disentuh.
- **20 Des 2026 · Pagi–siang–sore–malam:**
  - Bawaannya mengikuti jam perangkat pengunjung. Tombol 🕒/🌅/☀️/🌇/🌙 di HUD mengganti waktu secara manual, dan pilihannya disimpan.
  - Matahari bergerak dari timur ke barat. Warna langit, kabut, cahaya, dan awan berubah halus. Pagi dan sore berwarna keemasan dengan bayangan panjang.
  - Malam: langit biru gelap dengan bintang dan bulan, cahaya bulan kebiruan, jendela gedung menyala acak, genangan cahaya di bawah lampu jalan, lampu rumah lebih terang, dan lampu depan motor menyorot jalan.
- **Sisa:** mini-game RuangMS (fase 3, dikerjakan paling akhir), Kantor Karier dan Taman Proyek, uji di HP sungguhan, gambar pratinjau OG.

## 10. Yang masih ditunggu dari pemilik

- [x] Riwayat kerja (7 tempat, dari LinkedIn; pencapaian per tempat menyusul)
- [x] Keahlian (web, mobile, AI)
- [x] Avatar Rumah Zuhri: karakter 3D
- [x] Kontak: WhatsApp 0856-4898-9767, LinkedIn, Instagram (sudah di `src/konten/kontak.json`; email/GitHub belum)
- [ ] Tangkapan layar RuangMS yang boleh ditampilkan (disamarkan)
- [x] Nama final: **Kota Digital Zuhri**
