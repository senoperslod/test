# PremiumStore — Website Jualan Aplikasi Premium

Landing page + katalog + keranjang + checkout via WhatsApp untuk berjualan
aplikasi & layanan digital premium (Adobe, Spotify, Netflix, ChatGPT, dll).

## Fitur

- Landing page modern (hero, fitur, pricing, testimoni, FAQ, CTA, footer)
- Katalog 20+ produk dengan filter kategori & pencarian real-time
- Keranjang belanja (drawer) tersimpan di `localStorage`
- Checkout otomatis terkirim ke WhatsApp admin (link `wa.me`)
- Responsif (desktop, tablet, mobile) — dark theme dengan aksen gradient
- 100% HTML/CSS/JS murni, **tanpa build step**

## Struktur File

```
.
├── index.html      # Markup seluruh halaman
├── styles.css      # Styling lengkap (dark theme + responsive)
├── products.js     # Data produk (mudah diedit/ditambah)
├── app.js          # Logika filter, search, cart, checkout
└── README.md
```

## Cara Pakai

1. Buka `index.html` langsung di browser, **atau**
2. Jalankan server statis sederhana:

   ```bash
   python3 -m http.server 8000
   # lalu buka http://localhost:8000
   ```

## Kustomisasi

- **Nomor WhatsApp & nama toko**: edit `SHOP` di bagian atas `app.js`.
- **Tambah/ubah produk**: edit array `PRODUCTS` di `products.js`. Setiap
  produk butuh: `id`, `name`, `short`, `category`, `price`, `oldPrice`,
  `rating`, `sold`, `initials`, `color`, dan opsional `badge`.
- **Kategori baru**: tambahkan tombol `<button class="chip" data-filter="…">`
  di `index.html` lalu pakai nilai `data-filter` yang sama di field
  `category` produk.
- **Branding/warna**: ubah CSS variables di blok `:root` pada `styles.css`.

## Catatan

- Pembayaran dikonfirmasi manual oleh admin via WhatsApp (cocok untuk skala
  UMKM). Untuk otomatisasi, integrasikan payment gateway (Midtrans, Xendit, dll).
- Data produk hanya contoh — sesuaikan dengan ketersediaan & harga aktual kamu.
