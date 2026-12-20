/**
 * Konten RuangMS. Sumber: profil resmi RuangMS (ms-profile) dan brand profile.
 * Semua angka dan nama pada contoh tampilan adalah data contoh, bukan data siswa asli.
 */

export type IdAplikasi = 'satria' | 'siaga' | 'sakti' | 'smart'

export interface Aplikasi {
  id: IdAplikasi
  nama: string
  singkat: string
  panjang: string
  peran: string
  logo: string
  tempat: string
  npc: string
  warna: string // warna utama (titik cahaya)
  gelap: string
  terang: string
  inti: string
  fitur: string[]
  andalan: [string, string][]
}

export const APLIKASI: Aplikasi[] = [
  {
    id: 'satria',
    nama: 'MS SATRIA',
    singkat: 'SATRIA',
    panjang: 'Sistem Administrasi Tata Usaha dan Arsip',
    peran: 'Data induk',
    logo: '/img/ruangms/satria.svg',
    tempat: 'Ruang TU',
    npc: 'Bu TU',
    warna: '#F97316',
    gelap: '#431407',
    terang: '#FFEDD5',
    inti: 'Sumber data siswa, rombel, guru, dan mapel untuk semua aplikasi, sekaligus arsip Tata Usaha.',
    fitur: [
      'Arsip siswa dan administrasi Tata Usaha',
      'Surat bernomor otomatis, cetak PDF dengan kop',
      'Kerja massal Excel: daftar ulang, kenaikan, kelulusan',
      'Terhubung langsung ke aplikasi MS lainnya',
      'Cadangan terenkripsi dan verifikasi dua langkah',
    ],
    andalan: [
      ['Surat bernomor otomatis', 'Nomor urut, kop sekolah, dan PDF siap cetak dalam sekali klik.'],
      ['Kerja massal lewat Excel', 'Daftar ulang, kenaikan kelas, dan kelulusan untuk ratusan siswa sekaligus.'],
    ],
  },
  {
    id: 'siaga',
    nama: 'MS SIAGA',
    singkat: 'SIAGA',
    panjang: 'Sistem Informasi Absensi Guru & Anak didik',
    peran: 'Kehadiran',
    logo: '/img/ruangms/siaga.svg',
    tempat: 'Gerbang sekolah',
    npc: 'Pak Satpam',
    warna: '#14B8A6',
    gelap: '#042F2E',
    terang: '#CCFBF1',
    inti: 'Absen wajah di tablet, rekap otomatis, dan kabar kehadiran mingguan ke orang tua.',
    fitur: [
      'Absen wajah dengan cek wajah asli, bukan foto',
      'Master jam, jadwal khusus, dan kalender libur',
      'Rekap mingguan ke WhatsApp orang tua, lengkap dengan kartu gambar',
      'Laporan Excel dan PDF per kelas atau per guru',
      'Foto bukti absen terhapus otomatis setelah 90 hari',
    ],
    andalan: [
      ['Absen wajah, bukan foto', 'Tablet di gerbang mengenali wajah asli. Foto atau layar HP ditolak.'],
      ['Rekap mingguan ke orang tua', 'Kehadiran seminggu dikirim ke WhatsApp orang tua, lengkap dengan kartu gambar.'],
    ],
  },
  {
    id: 'sakti',
    nama: 'MS SAKTI',
    singkat: 'SAKTI',
    panjang: 'Sistem Administrasi Keuangan Terintegrasi',
    peran: 'Keuangan',
    logo: '/img/ruangms/sakti.svg',
    tempat: 'Loket bayar',
    npc: 'Bu Bendahara',
    warna: '#E9A41E',
    gelap: '#4A0412',
    terang: '#FDECC8',
    inti: 'Tagihan, pembayaran loket, tabungan siswa, serta kas dan bank sekolah dalam satu buku.',
    fitur: ['Tagihan per pos biaya dan per siswa', 'Pembayaran loket dengan kuitansi', 'Tabungan siswa', 'Kas, bank, dan laporan keuangan', 'Pengingat tagihan lewat WhatsApp'],
    andalan: [
      ['Pembayaran loket dan kuitansi', 'Tagihan per siswa, cicilan, dan kuitansi tercetak di loket.'],
      ['Tabungan, kas, dan bank', 'Saldo tabungan siswa dan buku kas sekolah selalu terbaru.'],
    ],
  },
  {
    id: 'smart',
    nama: 'MS Smart Test',
    singkat: 'Smart Test',
    panjang: 'Computer Based Test',
    peran: 'Ujian',
    logo: '/img/ruangms/smart.png',
    tempat: 'Lab komputer',
    npc: 'Pak Pengawas',
    warna: '#4CAF50',
    gelap: '#0B3B1F',
    terang: '#DCF5DD',
    inti: 'Ujian berbasis komputer yang aman, dari bank soal sampai nilai keluar.',
    fitur: [
      'Deteksi kecurangan dan aktivitas pindah tab',
      'Penguncian browser selama ujian',
      'Impor soal dari Excel, termasuk rumus matematika',
      'Pantau peserta secara langsung dari aplikasi pengawas',
      'Laporan nilai PDF dan Excel seketika',
    ],
    andalan: [
      ['Ujian terkunci dan diawasi', 'Browser dikunci selama ujian, setiap pindah tab tercatat.'],
      ['Pantau peserta langsung', 'Pengawas melihat siapa yang mengerjakan, selesai, atau perlu diperhatikan.'],
    ],
  },
]

export const RUANGMS = {
  judul: 'RuangMS',
  logo: '/img/ruangms/ruangms.svg',
  slogan: 'Empat aplikasi sekolah, satu sumber data.',
  ringkas: 'Isi sekali, langsung nyambung ke semua. Dipakai setiap hari di banyak sekolah.',
}

/** Alur data antaraplikasi (ekosistem). */
export const ALUR: { dari: string; ke: string; warna: string; ket: string }[] = [
  { dari: 'SATRIA', ke: 'SIAGA', warna: '#14B8A6', ket: 'Siswa, rombel, guru, dan pengampu, disinkronkan tiap jam.' },
  { dari: 'SATRIA', ke: 'SAKTI', warna: '#E9A41E', ket: 'Siswa dan kelas untuk tagihan dan tabungan.' },
  { dari: 'SATRIA', ke: 'Smart Test', warna: '#4CAF50', ket: 'Peserta, mapel, dan pengampu.' },
  { dari: 'SIAGA', ke: 'Orang tua', warna: '#14B8A6', ket: 'Rekap kehadiran mingguan lewat WhatsApp.' },
  { dari: 'SAKTI', ke: 'Loket & wali', warna: '#E9A41E', ket: 'Kuitansi pembayaran dan pengingat tagihan.' },
]

export function pesanWa(a?: Aplikasi) {
  return a
    ? `Halo Mas Zuhri, saya lihat ${a.nama} di portofolio Kota Digital Zuhri. Boleh tanya-tanya untuk sekolah kami?`
    : 'Halo Mas Zuhri, saya lihat RuangMS di portofolio Kota Digital Zuhri. Boleh tanya-tanya untuk sekolah kami?'
}
