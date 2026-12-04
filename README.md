# n8n — self-host + library workflow

Dua hal di repo ini: stack n8n yang bisa dijalankan sendiri lewat Docker Compose, dan kumpulan
workflow/referensi yang dipakai ulang.

## Isi

| Path | Keterangan |
|---|---|
| `docker-compose.yml` | stack n8n (`docker.n8n.io/n8nio/n8n`), port 5678, volume `./n8n-data` |
| `library/` | referensi workflow: `index.md` (daftar), `README.md` (cara menambah), `shopee/` |
| `workflows/` | sumber workflow versi SDK TypeScript, mis. `daily-zen-tip.workflow.ts` |

`workflows/*.workflow.ts` adalah **sumber** yang dikirim ke n8n untuk membuat workflow. Instance n8n
sendiri tidak menyimpan file ini — yang tersimpan hanya graph (nodes + connections) di database.

## Menjalankan

```bash
export N8N_ENCRYPTION_KEY=$(openssl rand -hex 32)
docker compose up -d
# buka http://localhost:5678
```

## Catatan

- Timezone instance default `America/New_York` bila container tidak diberi `GENERIC_TIMEZONE`.
  Workflow contoh disetel ke `Asia/Jakarta`.
- `N8N_SECURE_COOKIE=false` dipakai supaya tetap bisa login lewat HTTP di jaringan lokal.
- Jangan pernah menyimpan token/kunci di file workflow atau library — pakai credential n8n.

> Kumpulan referensi pribadi, bukan layanan produksi.