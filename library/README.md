# Library workflow n8n — folder referensi

Folder ini adalah tempat kamu menaruh kode/template/ekspor workflow yang ingin kamu pakai lagi
suatu saat. Hermes membacanya saat kamu minta dibuatkan workflow yang berhubungan dengan isi
folder ini. Tidak ada yang otomatis: Hermes membaca **index.md** di folder ini dulu, baru file
yang benar-benar diperlukan.

## Cara menambah satu referensi (3 langkah)

1. Taruh filenya di folder ini. Bebas formatnya (.json / .ts / .md / .txt / .txt berisi curl).
2. Buka `index.md`, tambahkan SATU baris di tabel "Milik kita":
   `| <kata kunci layanan> | <judul singkat> | <nama file> | <catatan> |`
3. Kalau file itu butuh credential, tulis nama credential-nya di kolom catatan. Jangan pernah
   taruh nilai token/kunci di file mana pun di folder ini.

Itu saja. Tidak perlu menyentuh skill Hermes atau config.

## Format mana yang paling berguna

| Kalau kamu punya | Simpan sebagai | Hermes bisa apa dengan itu |
|---|---|---|
| Ekspor dari UI n8n (Ctrl+A di canvas, lalu Copy, paste ke file) | `*.json` | Membaca SEMUA parameter apa adanya, dan bisa membuat workflow baru persis dari itu |
| Kode builder SDK (`workflow(id,name).add(...)...`) | `*.workflow.ts` | Membuat workflow langsung dari kode (paling rapi untuk diubah-ubah) |
| Resep API mentah (curl / dokumentasi endpoint) | `*.md` atau `*.txt` | Menerjemahkan jadi node HTTP Request beserta header/auth-nya |
| Tangkapan layar / catatan manual | `*.md` | Jadi konteks, tapi Hermes tidak bisa membaca gambar |

Rekomendasi: **ekspor JSON** untuk referensi yang harus persis, dan **.workflow.ts** untuk yang
ingin sering diubah. Untuk layanan yang tidak punya node sama sekali (Shopee, misalnya), resep
API mentah justru yang paling berguna.

## Dua tabel di index.md

- **Milik kita** — file nyata yang ada di folder ini.
- **Template pilihan** — id template n8n.io yang kita anggap berguna tapi belum disalin. Isinya
  diambil saat diperlukan lewat tool `get_template`, jadi tidak perlu disimpan di sini.

## Yang perlu kamu tahu soal "node tiktok" / "node shopee"

Node bernama `tiktok` atau `shopee` tidak ada di n8n (indeks 3.143 node: 0 hasil untuk shopee,
dan tidak ada node tiktok di template mana pun). Yang dipakai orang adalah node
`HTTP Request` yang memanggil API layanan itu, kadang dibantu layanan pihak ketiga
(Bright Data, Dumpling, Blotato, Apify). Jadi kalau kamu menyimpan "referensi tiktok", yang
paling berguna disimpan adalah: URL endpoint, header, body, dan cara ambil tokennya.
