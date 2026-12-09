# JANTEEZ | Premium & Performans Jant Platformu

Statik HTML, CSS ve Vanilla JavaScript ile geliştirilmiş JANTEEZ e-ticaret web projesi.

## Proje Yapısı

```text
janteez-web/
├── index.html          # Ana sayfa
├── urunler.html        # Jant kataloğu ve filtreleme
├── hakkimizda.html     # Manifesto sayfası
├── iletisim.html       # Fitment danışmanlığı & iletişim
├── odeme.html          # Sepet ve ödeme adımı
├── css/styles.css      # Tasarım sistemi
├── js/
│   ├── data.js         # Ürün verileri
│   ├── main.js         # Sepet (localStorage), filtreler ve modal
│   └── checkout.js     # Ödeme sayfası mantığı
├── assets/             # Görseller, logo, fontlar ve video
├── vercel.json         # Vercel yönlendirme ve önbellek ayarları
└── package.json        # Proje tanımı
```

## Vercel ile Deploy

Bu proje herhangi bir build adımı gerektirmez (saf statik web sitesi).

### Yöntem 1: GitHub + Vercel (Önerilen)
1. Bu klasörü bir GitHub deposuna (repository) yükleyin.
2. [vercel.com/new](https://vercel.com/new) adresinden GitHub deponuzu seçin.
3. **Framework Preset:** `Other` olarak bırakın, **Build Command** boş olsun, **Output Directory** `.` (veya boş) bırakın.
4. **Deploy** butonuna tıklayın.

### Yöntem 2: Vercel CLI
Node.js kurulu bir ortamda proje klasörü içinde:
```bash
npx vercel --prod
```

## Lokal Önizleme (Windows)

```powershell
powershell -ExecutionPolicy Bypass -File .\server.ps1
```
Tarayıcıda `http://localhost:8085/` adresini açın.
