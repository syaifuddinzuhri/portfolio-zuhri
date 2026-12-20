import data from './profil.json'

/** Profil pemilik untuk zona Rumah Zuhri. Data sensitif (alamat, tanggal lahir, email pribadi) sengaja tidak disimpan. */
export const PROFIL = data

export type TabProfil = 'tentang' | 'keahlian' | 'perjalanan'

/** Tiga titik interaksi di halaman Rumah Zuhri. */
export const TAB_PROFIL: { id: TabProfil; judul: string; sub: string; warna: string }[] = [
  { id: 'tentang', judul: 'Tentang Zuhri', sub: 'Teras rumah', warna: '#F59E0B' },
  { id: 'keahlian', judul: 'Keahlian', sub: 'Meja kerja', warna: '#06B6D4' },
  { id: 'perjalanan', judul: 'Perjalanan', sub: 'Pendidikan & kerja', warna: '#A78BFA' },
]

/** Kelompok keahlian diurutkan per lantai Menara Skill (1 = dasar, 6 = puncak). */
export const LANTAI_SKILL = [...PROFIL.keahlian].sort((a, b) => a.lantai - b.lantai)
