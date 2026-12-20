import { ZONA, hadapZona } from './tataLetak'
import { Awan, Laut, Pohon, Rumput, Tanah } from './Alam'
import { Bundaran, LampuJalan } from './Bundaran'
import { GedungKota } from './Gedung'
import { Jalan } from './Jalan'
import { LaluLintas } from './Mobil'
import { Sekolah } from '../zona/Sekolah'
import { Warung } from '../zona/Warung'
import { Konstruksi } from '../zona/Konstruksi'
import { Rumah } from '../zona/Rumah'
import { Menara } from '../zona/Menara'

export function Kota({ hp }: { hp: boolean }) {
  return (
    <group>
      <Tanah />
      <Laut />
      <Jalan />
      <Bundaran />
      <LampuJalan />
      <Pohon />
      <Rumput jumlah={hp ? 2500 : 7000} />
      <GedungKota />
      <LaluLintas />
      <Awan />
      {ZONA.map((z) => (
        <group key={z.id} position={[z.x, 0, z.z]} rotation-y={hadapZona(z)}>
          {z.jenis === 'sekolah' && <Sekolah lebar={z.lebar} dalam={z.dalam} />}
          {z.jenis === 'warung' && <Warung lebar={z.lebar} dalam={z.dalam} />}
          {z.jenis === 'proyek' && <Konstruksi zona={z} />}
          {z.jenis === 'rumah' && <Rumah lebar={z.lebar} dalam={z.dalam} />}
          {z.jenis === 'menara' && <Menara lebar={z.lebar} dalam={z.dalam} />}
        </group>
      ))}
    </group>
  )
}
