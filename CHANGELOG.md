# Changelog

Bu dosya AISTA Welcome Page sürüm geçmişini ve mimari iyileştirmeleri kaydeder.

## [3.0.0] - 2026-12-02

İlk herkese açık sürüm. Kişisel "Stalogic AI Dashboard" panosu, herkesin kurup kullanabileceği AISTA Welcome Page'e dönüştürüldü.

### Added
- **TR / EN arayüz:** Dil tarayıcıdan algılanır ve Ayarlar'dan sayfa yenilenmeden değiştirilir. Tüm arayüz metinleri `js/locales/tr.js` ve `js/locales/en.js` sözlüklerine taşındı.
- **İkon seçici:** Düzenleme penceresine üç sekmeli seçici eklendi. Seçilmiş 191 ikonda Türkçe ve İngilizce arama, 1856 ücretsiz Font Awesome ikonunda ad araması, `<i class="...">` kodunu doğrudan yapıştırma ve kendi görselini (PNG, JPG, WebP, SVG) 64x64 PNG olarak yükleme.
- **Kendi görselin ile kısayol ikonu:** Üst kısayol, alt kısayol ve AI kutucuklarında `image` alanı.
- **Güvenli depolama:** Tüm anahtarlar `awp.` önekiyle saklanır. Eski sürümün verisi ilk açılışta otomatik taşınır; taşıma yarıda kalırsa geri alınır ve sonraki açılışta yeniden denenir.
- **Yedek dosya biçimi:** `aista-welcome-page-backup-YYYY-MM-DD.json`. İçe aktarma eski biçimi de kabul eder, bozuk alanları listeler ve yazma yarıda kalırsa önceki verileri geri yükler.
- **Varsayılan duvar kâğıdı ve SVG logo:** `assets/images/background.jpg` ve `assets/images/stalogic.svg`.
- **Tarafsız ilk kurulum içeriği:** Yaygın siteler, yapay zeka araçları ve örnek menü.
- **Testler:** Node'un yerleşik test çalıştırıcısıyla 94 birim testi (`npm test`).
- **Dokümantasyon:** Türkçe ve İngilizce README, `docs/overview.md`, `docs/features.md`, `docs/usage.md`, MIT lisansı ve üçüncü taraf bildirimleri.

### Changed
- **Modüler yapı:** Tek parça `app.js`, `js/` altında `window.AWP` üzerinden haberleşen özellik dosyalarına bölündü. ES module ve `fetch` kullanılmadığı için `file://` altında da çalışır.
- **Yedekleme:** Dışa aktarma artık yalnızca bu uygulamanın anahtarlarını içerir; aynı `file://` origin'ini paylaşan başka sayfaların verisi yedeğe karışmaz.
- **Ad:** Uygulama adı, manifest ve paket adı "AISTA Welcome Page" oldu.

### Fixed
- Bozuk bir yedeğin içe aktarılması sayfanın boş açılmasına yol açmıyor; geçersiz öğeler ayıklanır ve saat her durumda çalışır.
- Türkçe arayüzde büyük harfe çevrilen kullanıcı içeriğinde `i` harfinin `İ` olması engellendi.
- Logo yüklenemediğinde görünen yedek metindeki yazım hatası düzeltildi.

### Removed
- Sahte sıcaklık göstergesi ve Unsplash varsayılan duvar kâğıdı (dış istek).
- Kullanılmayan Tailwind Play CDN kopyası (`tailwind.js`), `tailwind_config.js` ve `fav_loader.js`.
