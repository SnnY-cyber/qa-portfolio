# QA portfolio

Buğra Coşkuntuna'nın portfolyo sitesi ve siteyi kontrol eden Playwright testleri.

Site: https://snny-cyber.github.io/qa-portfolio/

`index.html` tek dosyadır. Yazı tipleri ve çizimler içindedir, dışarıdan bir şey yüklemez.

## Testler

| Dosya | Ne kontrol ediyor |
|---|---|
| `tests/bug-hunt.spec.ts` | Hata avındaki 6 hata bulunuyor mu, doğru girişte boşuna hata sayılıyor mu |
| `tests/site.spec.ts` | Sayfa içi linkler, CV dosyaları, iki dil, axe erişilebilirlik taraması, yana taşma |
| `tests/demos.spec.ts` | Case demoları, QA rehberi ve oyun |
| `tests/character.spec.ts` | Karakteri sürükleme, düşme, klavyeyle yürütme |
| `tests/visual-game.spec.ts` | "Ekranda ne değişti?" oyunu |

Her test masaüstü ve telefon boyutunda çalışır. Sayfa JavaScript hatası verirse test kalır.

Hata avındaki hatalar bilerek bırakıldı. Biri düzeltilirse test kalır.

## Çalıştırma

Node.js 20+ ve Python 3 gerekir.

```bash
npm install
npx playwright install chromium
npm test
```

GitHub Actions push ve pull request'lerde repodaki `index.html`'i, her sabah da yayındaki siteyi test eder. Rapor, çalışmanın dosyalarına eklenir.
