# Kota Digital Zuhri

Portofolio 3D Syaifuddin Zuhri: pengunjung naik motor (dan bisa turun jalan kaki) keliling kota 3D. Rancangan dan progres ada di [RANCANGAN.md](RANCANGAN.md).

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil statis di dist/
```

## Kontrol

| | Laptop | HP |
|---|---|---|
| Jalan / belok | WASD / panah | Joystick kiri |
| Ngebut / lari | Shift | Joystick didorong penuh |
| Turun / naik motor | F atau E | Tombol 🚶 / 🏍️ |
| Rem / lompat | Spasi | Tombol ⤒ |
| Klakson | H | Tombol 📯 |
| Putar kamera | Seret mouse | Seret layar |

## Deploy ke Hostinger (otomatis lewat Git)

Repo: https://github.com/syaifuddinzuhri/portfolio-zuhri

1. Push ke `main` → GitHub Actions (`.github/workflows/deploy.yml`) menjalankan `npm run build` dan menaruh isi `dist/` di branch **`deploy`**.
2. hPanel → Website syaifuddinzuhri.my.id → **Advanced → Git**: repository `https://github.com/syaifuddinzuhri/portfolio-zuhri.git`, branch **`deploy`**, directory dikosongkan (langsung ke `public_html`).
3. Aktifkan **Auto Deployment** di hPanel dan pasang URL webhook-nya di GitHub (Settings → Webhooks), supaya setiap deploy baru langsung ditarik.

## Mengisi konten

- Nama kota dan teks pembuka: `src/konten/situs.ts`
- Kontak: `src/konten/kontak.json`. Tombol WhatsApp muncul setelah `whatsapp` diisi (format `628xxxxxxxxxx`).
- Letak zona, jalan, gedung: `src/dunia/tataLetak.ts`

## Struktur

```
src/
  dunia/   tataLetak (peta, gedung, tabrakan), Kota, Jalan, Gedung (+teksturGedung), Alam (tanah, laut, pohon, rumput, awan),
           Bundaran (tugu, lampu jalan), Mobil (lalu lintas), Langit (matahari, IBL), Efek (AO, bloom, tone mapping)
  pemain/  Pemain (fisika motor, jalan kaki, kamera), ModelMotor, ModelOrang (sendi + pose), kontrol
  zona/    Sekolah (RuangMS), Warung (dermaga), Konstruksi, Papan
  ui/      LayarMuka, Hud, PetaMini, Joystick
  suara/   sfx (mesin, klakson)
  konten/  situs.ts, kontak.json
```
