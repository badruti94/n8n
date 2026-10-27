# Index library workflow

Aturan: satu baris per referensi. Tambah baris saat menambah file, hapus baris saat file hilang.
Hermes membaca file ini lebih dulu, lalu hanya file yang relevan.

## Milik kita

| Layanan / kata kunci | Judul | File | Catatan |
|---|---|---|---|
| zen, github api, jadwal, contoh dasar | Daily Zen Tip (3 node: Schedule → HTTP GET api.github.com/zen → Edit Fields) | ../workflows/daily-zen-tip.workflow.ts | Tanpa credential. Timezone Asia/Jakarta. Sumber kode SDK, bukan ekspor. |
| contoh dasar, 3 node | workflow pertama (id OJJMqZ93FA46b3Ie) | BELUM DIEKSPOR | Ambil graph-nya dari instance lewat get_workflow_details / n8n_get_workflow, lalu simpan sebagai .json di folder ini. |
| shopee, order, toko online, sandbox | Toko Online Order Pack v2 (17 node: refresh token otomatis + pagination cursor + partner_key dari $env + get_order_detail dipecah 50 SN) | shopee/toko-online-order-pack-v2.json | PAKAI INI. Butuh env SHOPEE_PARTNER_KEY di container. Placeholder tersisa: partner_id, shop_id, refresh_token, sheet URL, WA phone_number_id. Sudah diuji import ke n8n 2.44.6 (17/17 node). Sumber: turunan v1 + perbaikan. |
| shopee, order, versi asli, pembanding | Toko Online Order Pack v1 (12 node, sebelum perbaikan) | shopee/Workflow JSON — Toko Online Order Pack.json | Versi asli. Catatan: access_token statis, page_size 20 tanpa pagination, partner_key ada di dalam node. Disimpan sebagai pembanding v1→v2. |
| shopee, test, dummy, tanpa api | Test Dummy Workflow (5 node, tanpa API Shopee) | shopee/Test Dummy Workflow.json | Untuk menguji Normalize → Sheet → WA tanpa kredensial Shopee. Sheet & WA tetap butuh placeholder diisi. |
| shopee, data dummy, contoh respons | Data Dummy Shopee (3 order sandbox) | shopee/Data Dummy Shopee.json | Bentuk {response:{order_list:[...]}}, persis yang dibaca node Normalize Orders. |
| shopee, panduan, setup, signing | Panduan Setup & Demo (dokumentasi 1 halaman) | shopee/Panduan Setup & Demo.md | Langkah import, penjelasan signing HMAC-SHA256, Sheet, WA, checklist test, catatan jujur, checklist gig Fiverr. |

## Template pilihan (belum disalin — diambil saat diperlukan)

Ambil isinya dengan `get_template(id)`. Angka di kolom id adalah id di n8n.io.

| Layanan | Judul template | id | Node yang dipakai |
|---|---|---|---|
| tiktok / scrape profil | Scrape TikTok Profile & Transcript with Dumpling AI and Save to Google Sheets | 4328 | httpRequest, set, googleSheets |
| tiktok / kumpulkan data pengguna | Auto-Scrape TikTok User Data via Dumpling AI and Segment in Airtable | 4326 | airtableTrigger, httpRequest, if, airtable |
| tiktok / kumpulkan creator | Scrape TikTok Influencer Profiles with Bright Data API to Google Sheets | 5434 | formTrigger, httpRequest, googleSheets |
| tiktok / cross-post | Cross-Post Tiktok Videos to Multiple Social Media Platforms with RSS & Blotato | 9780 | httpRequest, code, googleDrive, rssFeedRead |
| tiktok / publish video | Automate TikTok Video Posting from Google Sheets & Drive with Blotato | 7731 | googleSheets, blotato |
| tiktok / monitor tren | Monitor social media trends across Reddit, Instagram & TikTok with Apify | 8450 | httpRequest, stickyNotes |
| shopee | (tidak ada template, tidak ada node) | — | Pakai HTTP Request ke Shopee Open API; simpan resepnya sebagai .md di folder ini |
