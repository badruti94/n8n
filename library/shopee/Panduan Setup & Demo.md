# Panduan — Toko Online Order Pack (Shopee → Sheet → WA)

Workflow portofolio #2 dari blueprint n8n. File workflow: `n8n-toko-online-order-pack.json`
(12 node, import ke n8n → isi kredensial → test → aktifkan).

## Alur node

```
Schedule (15 mnt) → Shopee Config → Prepare get_order_list → Get Order List
→ Extract Order SNs → Dedup Order SNs → Prepare get_order_detail → Get Order Detail
→ Normalize Orders → Append to Master Sheet → Has Phone? → Send WA Status Update
```

Kenapa urutannya begitu: Sheet ditulis dulu (sumber kebenaran), WA dikirim sesudahnya.
Kalau WA gagal, datanya sudah aman di Sheet. Dedup pakai static data n8n (order_sn
yang sudah diproses tidak diambil lagi).

## 1. Import

n8n → Workflows → ⋯ → Import from File → pilih `n8n-toko-online-order-pack.json`.
Kalau n8n memperingatkan versi node, biarkan auto-upgrade. Workflow dalam keadaan
non-aktif — jangan diaktifkan sebelum test di bawah lolos.

## 2. Isi Shopee Config (node "Shopee Config")

Daftar gratis di [Shopee Open Platform](https://open.shopee.com/) → buat app →
pakai environment **sandbox** dulu. Yang diisi:

- `partner_id` — dari dashboard developer app-mu
- `partner_key` — dari dashboard developer app-mu
- `shop_id` — ID toko sandbox-mu
- `access_token` — dari flow otorisasi sandbox (app di-authorize oleh toko →
  dapat code → tukar jadi access_token via `/auth/token/get`)
- `base_url` — biarkan `https://partner.test-stable.shopeemobile.com` (sandbox).
  Produksi nanti: `https://partner.shopeemobile.com`.

Cara kerja signing (biar paham, bukan sekadar tempel): tiap request Shopee butuh
`sign` = HMAC-SHA256 dari string `partner_id + path + timestamp + access_token +
shop_id`, kuncinya `partner_key`. Dua node Code "Prepare ..." menghitung ini —
satu untuk `get_order_list`, satu untuk `get_order_detail` (path-nya beda, jadi
sign-nya beda).

## 3. Google Sheets

1. Buat spreadsheet "Master Order" dengan header baris pertama persis:
   `order_sn | buyer | items | total | status | created`
2. Node "Append to Master Sheet" → pilih kredensial Google Sheets (OAuth2) →
   isi documentId dengan URL/ID spreadsheet-mu → sheet "Sheet1".
3. Mapping kolom sudah diset sesuai header di atas.

## 4. WhatsApp Business Cloud

1. Di Meta for Developers → buat app → produk WhatsApp → catat
   `phone_number_id` → isi di node "Send WA Status Update".
2. Template `order_status_update` (bahasa `id`, 3 parameter: nama buyer,
   nomor order, status) harus **di-approve Meta dulu** sebelum bisa dipakai
   ke nomor asli. Untuk test pertama, ganti template ke `hello_world`
   (template bawaan Meta untuk testing).
3. Node "Has Phone?" memastikan WA hanya dikirim kalau order punya nomor —
   order tanpa nomor tetap tercatat di Sheet, tapi tidak memicu error WA.

## 5. Test (pakai data dummy sandbox)

1. Klik "Execute Workflow" (manual, bukan toggle Active).
2. Cek eksekusi node per node: Get Order List harus mengembalikan
   `response.order_list`; Normalize harus menghasilkan baris rapi.
3. Cek Sheet terisi + WA test terkirim.
4. Jalankan manual kedua kalinya: tidak boleh ada baris duplikat (dedup bekerja).
5. Kalau lolos → toggle workflow ke **Active** (jalan tiap 15 menit).

## 6. Catatan jujur (baca sebelum dipakai ke klien)

- **Nomor WA pembeli:** di sandbox pakai data dummy. Di produksi, nomor dari
  Shopee bisa tersensor demi privasi — untuk toko nyata, pakai nomor yang
  pembeli isi sendiri di checkout / opt-in, bukan mengandalkan field Shopee.
- **Dedup:** memakai static data workflow n8n. Kalau workflow dihapus lalu
  di-import ulang, riwayat dedup hilang (order lama bisa masuk lagi sekali).
  Varian v2: dedup dengan baca Sheet dulu (lookup order_sn) — lebih kokoh
  untuk klien, tapi tambah 2 node.
- **partner_key di node Set:** praktis untuk demo, tapi JANGAN commit/share
  file JSON yang sudah berisi key asli. Untuk klien, pindahkan key ke
  environment variable n8n (`$env`) atau credential store.
- **Verifikasi API:** detail endpoint Shopee di atas mengikuti dokumentasi
  Open Platform yang berlaku saat penulisan. Sebelum dipakai ke klien nyata,
  cek ulang di [dokumen Shopee](https://open.shopee.com/documents) — API bisa
  berubah.
- **Notifikasi gagal (v2):** blueprint minta IF sync gagal → Telegram admin.
  Itu belum ada di file ini — tambahkan via Error Trigger workflow terpisah
  (Error Trigger → Telegram Send) begitu v1 stabil.

## 7. Ke gig Fiverr (checklist dari blueprint)

- [ ] Workflow JSON rapi + nama jelas (pembeli yang memiliki file ini)
- [ ] Dokumen ini sebagai dokumentasi 1 halaman
- [ ] Video Loom walkthrough 2–5 menit pakai data dummy
- [ ] Judul outcome-first: "I will automate your Shopee orders into Sheets
      and WhatsApp updates" (bukan "I will build n8n workflows")
- [ ] Niche down: "untuk toko Shopee"
- [ ] Jangkar harga: Standard $200–500; versi multi-marketplace
      (Shopee+TikTok+Lazada) masuk Advanced $500–1.800

---

# v2 — perbaikan sebelum dipakai ke klien

File: `toko-online-order-pack-v2.json` (17 node). Versi v1 di atas tetap benar untuk v1 dan
sengaja disimpan sebagai pembanding.

## Alur v2

```
Schedule 15 mnt → Shopee Config → Token State → Perlu Refresh Token?
   ├─ ya    → Prepare refresh token → Refresh Access Token → Simpan Token Baru ┐
   └─ tidak ─────────────────────────────────────────────────────────────────┴→
   Prepare get_order_list → Get Order List (page_size 100 + pagination cursor)
   → Ambil Order SN (semua halaman) → Dedup Order SNs → Prepare get_order_detail
   (dipecah 50 SN per request) → Get Order Detail → Normalize Orders
   → Append to Master Sheet → Has Phone? → Send WA Status Update
```

## Apa yang diperbaiki dan kenapa

1. **Refresh token otomatis.** access_token Shopee berumur pendek (hitungan jam), sedangkan v1
   menyimpannya sebagai teks statis di node Set — workflow akan berhenti dengan error otorisasi
   begitu token kedaluwarsa. v2 menyimpan access_token + refresh_token di
   **workflow static data** dan menyegarkan sendiri kalau umurnya sudah lewat `token_ttl_seconds`
   (default 3 jam). Penting: Shopee **memutar** refresh_token setiap kali dipakai — yang lama
   tidak berlaku lagi, jadi hasil rotasi harus disimpan (v2 melakukannya).

2. **Pagination.** v1 memakai `page_size: 20` tanpa pernah memeriksa `more`/`next_cursor`, jadi
   kalau dalam 15 menit ada lebih dari 20 pesanan, sisanya HILANG tanpa error. v2:
   `page_size: 100` (maksimum API) + pagination bawaan n8n (mode *update a parameter in each
   request*, parameter `cursor` diambil dari `$response.body.response.next_cursor`, berhenti saat
   `$response.body.response.more === false`, dibatasi 50 request). Node **Ambil Order SN (semua
   halaman)** menggabungkan seluruh halaman, dan kalau ternyata masih ada halaman tersisa ia
   **gagal dengan suara** alih-alih diam-diam membuang pesanan.

3. **partner_key tidak lagi ada di dalam node.** Nilainya diambil dari environment container:
   `={{ $env.SHOPEE_PARTNER_KEY }}`. Tujuannya: file JSON ini aman dibagikan sebagai portofolio
   karena tidak pernah memuat key asli.

4. **get_order_detail dipecah 50 SN per request** (batas API Shopee). v1 mengirim seluruh order SN
   dalam satu request, jadi sekali ada lebih dari 50 pesanan request-nya ditolak dan tidak ada yang
   tercatat.

## Setup tambahan untuk v2

Tambahkan key ke environment container n8n (sekali saja):

`/home/badru/n8n/.env`
```
SHOPEE_PARTNER_KEY=isi_partner_key_di_sini
```

`/home/badru/n8n/docker-compose.yml` — tambahkan satu baris di bagian `environment:` dan satu
`env_file`:
```yaml
    env_file:
      - .env
    environment:
      - N8N_ENCRYPTION_KEY=${N8N_ENCRYPTION_KEY}
      - N8N_SECURE_COOKIE=false
      - SHOPEE_PARTNER_KEY=${SHOPEE_PARTNER_KEY}
```
Lalu `docker compose up -d` (container dibuat ulang). Kalau setelah itu ekspresi `$env` menghasilkan
kosong, set juga `N8N_BLOCK_ENV_ACCESS_IN_NODE=false` — di sebagian versi n8n akses env di dalam
node dibatasi.

`refresh_token` awal tetap diisi di node **Shopee Config** (dari flow otorisasi sandbox). Nilai itu
hanya dipakai saat pertama; sesudah itu yang berlaku adalah hasil rotasi di static data. Kalau
workflow dihapus lalu di-import ulang, static data ikut hilang → isi lagi refresh_token terbaru
dari dashboard Shopee.

## Status verifikasi (jujur, baca ini)

Sudah dibuktikan:
- File v2 **berhasil di-import ke n8n 2.44.6** tanpa error: 17 node dan 16 koneksi utuh, tidak ada
  typeVersion yang diubah, tersimpan sebagai draft non-aktif. (Diuji lewat Public API, lalu
  dihapus lagi supaya instance tidak kotor.)
- Node Set, If, dan HTTP Request v2-nya **lolos validasi node** (0 error, 0 warning) — termasuk
  struktur `assignments` bersarang dan konfigurasi pagination.
- Graf-nya bersih: tidak ada koneksi ke node yang tidak ada, tidak ada node yang terputus dari
  trigger.

BELUM diuji (dan tidak bisa diuji tanpa kredensial sandbox):
- Panggilan sebenarnya ke API Shopee: refresh token, pagination, dan pemecahan 50 SN. Semua
  endpoint dan bentuk respons di sini mengikuti dokumentasi Open Platform saat ditulis.
- Perilaku n8n saat pagination mengirim `cursor` pada request kedua dan seterusnya. Request
  PERTAMA tidak mengirim cursor sama sekali (parameter cursor hanya ditambahkan oleh mesin
  pagination), jadi tidak ada risiko cursor kosong di awal.
- Batas `more` Shopee: kalau sandbox ternyata memakai nama field berbeda (mis. `more` vs
  `has_more`), ubah `completeExpression` di node Get Order List.
