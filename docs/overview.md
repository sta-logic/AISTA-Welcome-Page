# Mimari ve Genel Bakış

AISTA Welcome Page, `welcomepage.html` ve onun yüklediği düz script dosyalarından oluşan, çalışma anında hiçbir dış bağımlılığı olmayan ve tamamen istemci tarafında işleyen bir yeni sekme panosudur.

## Tasarım İlkeleri

- **Çalışma anında sıfır bağımlılık:** Tailwind CSS önceden derlenmiş tek bir dosyadır (`assets/css/tailwind.css`). Font Awesome, Inter ve JetBrains Mono yerel dosyalar olarak gelir. Sayfa açılırken CDN'e veya internete istek gönderilmez.
- **`file://` uyumu:** Tarayıcılar `file://` altında ES module ve `fetch` yüklemelerini engeller. Bu yüzden tüm modüller, sözlükler ve ikon indeksi global bir nesneye değer atayan düz `<script>` dosyalarıdır.
- **MV3 CSP uyumu:** `manifest.json` içindeki içerik güvenliği politikası nedeniyle inline script, inline olay işleyicisi (`onclick` vb.) ve `eval` kullanılmaz. Tüm olaylar `js/main.js` içinde bağlanır.
- **Gizlilik:** Veriler yalnızca tarayıcının `localStorage` alanında tutulur. Dışa aktarma yalnızca bu uygulamanın anahtarlarını içerir.

## Modüller

Her dosya kendini `window.AWP` nesnesine ekler ve yüklenirken DOM'a dokunmaz; tüm başlatma işi `DOMContentLoaded` sonrasında `js/main.js` tarafından yapılır.

| Dosya | Namespace | Sorumluluk |
| :--- | :--- | :--- |
| `js/core.js` | `AWP.safe` | HTML kaçışı, URL protokol izin listesi, renk normalleştirme, CSS `url()` güvenliği |
| `js/storage.js` | `AWP.storage` | Önekli okuma/yazma, eski sürümden geçiş, yedek dışa/içe aktarma |
| `js/locales/tr.js`, `en.js` | `AWP.locales` | Arayüz sözlükleri |
| `js/i18n.js` | `AWP.i18n` | Dil algılama, `t()` çevirisi, statik metinlerin uygulanması |
| `js/defaults.js` | `AWP.defaults` | İlk kurulum içeriği |
| `js/data/icons.js` | `AWP.iconData` | Üretilmiş ikon indeksi (seçilmiş liste ve tam liste) |
| `js/icon-utils.js` | `AWP.icons` | İkon arama, kod ayıklama, görsel küçültme |
| `js/state.js` | `AWP.state`, `AWP.collections` | Yüklenen veri ve koleksiyon kaydı |
| `js/dialogs.js` | `AWP.dialogs` | Uyarı, onay ve giriş pencereleri |
| `js/navigation.js` | `AWP.nav` | Bağlantı açma ve arama |
| `js/render.js` | `AWP.render` | Kısayol, görev ve not çizimi |
| `js/widgets.js` | `AWP.widgets` | Görev ve not ekleme, işaretleme, silme |
| `js/edit-modal.js` | `AWP.editModal` | Kısayol düzenleme penceresi |
| `js/icon-picker.js` | `AWP.iconPicker` | Üç sekmeli ikon seçici |
| `js/dragdrop.js` | `AWP.dragdrop` | Sürükle-bırak sıralama |
| `js/menu-editor.js` | `AWP.menuEditor` | Navigasyon menüsü editörü |
| `js/settings.js` | `AWP.settings` | Ayarlar paneli, arka plan, saat rengi, logo, dil |
| `js/backup.js` | `AWP.backup` | Dışa/içe aktarma arayüzü |
| `js/clock.js` | `AWP.clock` | Saat ve tarih |
| `js/spotlight.js` | `AWP.spotlight` | Cam panellerdeki fare ışığı efekti |
| `js/main.js` | - | Olay bağlama ve başlatma |

Yükleme sırası `welcomepage.html` içinde sabittir: `core`, `storage`, `locales`, `i18n`, `defaults`, `data/icons`, `icon-utils`, `state`, ardından özellik modülleri ve en sonda `main`.

## Başlatma Döngüsü

1. `storage.migrateLegacy()` eski sürümün verisini gerekiyorsa taşır.
2. `collections.load()` koleksiyonları ve ayarları yükler; eksik veriler varsayılanlarla tamamlanır.
3. Dil seçilir (kayıtlı tercih, yoksa tarayıcı dili) ve statik metinler uygulanır.
4. Olaylar bağlanır, tema uygulanır.
5. Kısayollar ve ayarlar çizilir; biri bozuk veri yüzünden hata verse bile saat ve ışık efekti başlatılır.

## `localStorage` Anahtarları

Tüm anahtarlar `awp.` önekiyle saklanır. Bu önek, aynı `file://` origin'ini paylaşan başka yerel sayfalarla çakışmayı önler.

| Anahtar | Tür | Açıklama |
| :--- | :--- | :--- |
| `awp.topIcons` | JSON dizisi | Üst çubuk kısayolları |
| `awp.footerIcons` | JSON dizisi | Alt çubuk kısayolları |
| `awp.middleWidgets` | JSON dizisi | Orta widget'lar |
| `awp.aiWidgets` | JSON dizisi | Yapay zeka kutucukları |
| `awp.engineWidgets` | JSON dizisi | Motor düğmeleri |
| `awp.hubWidget` | JSON dizisi | Hub kutucuğu (tek öğe) |
| `awp.tasks` | JSON dizisi | TASKBOARDZ görevleri |
| `awp.moodboardz` | JSON dizisi | MOODBOARDZ notları |
| `awp.appConfigs` | JSON nesnesi | Menü, arka plan, saat rengi, logo, link davranışı ve dil ayarları |
| `awp.theme` | `"dark"` veya `"light"` | Tema |
| `awp.preImport` | JSON nesnesi | Son içe aktarma öncesi alınan güvenlik kopyası |
| `awp.migrationPending` | `"1"` | Başarısız bir geçişin yeniden denenmesi gerektiğini işaretler |

`awp.appConfigs` alanları: `menu`, `bgMode` (`ambient`, `gradient`, `image`), `bgValue`, `bgImage`, `clockColor`, `logoPath`, `logoHeight`, `openInNewTab`, `language` (`tr`, `en`).

Kısayol öğeleri `id`, `name`, `color`, `url` ve koleksiyona göre `icon`, `image`, `subtitle`, `newTab` alanlarını taşır. `image` alanı yalnızca `data:image/png` biçiminde bir görsel olabilir.

## Eski Sürümden Geçiş

Önceki sürüm aynı verileri önek olmadan saklıyordu. İlk açılışta:

- Hiç `awp.` anahtarı yoksa ve eski `appConfigs` (nesne) ile `topIcons` (dizi) geçerliyse, uygulama anahtarları önekli adlara kopyalanır. Başka uygulamalara ait anahtarlara dokunulmaz.
- Eski anahtarlar silinmez.
- Eski duvar kâğıdı yolu `assets/images/white-bg3.jpg` otomatik olarak `assets/images/background.jpg` olarak güncellenir.
- Kopyalama yarıda kalırsa yazılan anahtarlar geri alınır, `awp.migrationPending` işaretlenir ve geçiş sonraki açılışlarda başarılı olana kadar yeniden denenir.

## Yedek Dosya Biçimi

Dışa aktarma `aista-welcome-page-backup-YYYY-MM-DD.json` dosyasını üretir:

```json
{
  "app": "aista-welcome-page",
  "version": 1,
  "data": {
    "topIcons": "[...]",
    "appConfigs": "{...}",
    "theme": "dark"
  }
}
```

İçe aktarma bu biçimi ve eski sürümün düz biçimini (anahtarlar doğrudan kökte) kabul eder. Yalnızca uygulama anahtarları işlenir; bozuk değerler reddedilir ve onay penceresinde listelenir. Yazmadan önce mevcut veriler `awp.preImport` altına kopyalanır; yazma yarıda kalırsa önceki değerler geri yüklenir.

## Güvenlik

- `innerHTML` ile yazılan her değer `escapeHtml` ile kaçırılır.
- Bağlantılar yalnızca `http:`, `https:`, `mailto:` ve sayfanın kendi protokolüne izin verir; `javascript:` gibi adresler engellenir.
- Renkler `#RRGGBB` biçimine normalleştirilir.
- Yüklenen görseller tarayıcıda 64x64 PNG'ye dönüştürülür; SVG dosyaları da rasterleştirilir, böylece içlerindeki script çalışamaz.

## İkon İndeksi

`js/data/icons.js` dosyası `scripts/build-icon-index.py` ile üretilir. Script, Font Awesome Free 6.4.0 metadata dosyasından ücretsiz ikonların tam listesini çıkarır ve `scripts/icon-curated.json` içindeki elle yazılmış, Türkçe ve İngilizce anahtar kelimeli 191 ikonluk listeyi doğrular. Üretilen dosya repoda durur; yeniden üretmek için bir kez ağ bağlantısı gerekir.

## Testler

`tests/` klasöründeki testler Node'un yerleşik test çalıştırıcısıyla (`npm test`) çalışır ve ek paket gerektirmez. Modüller bir `vm` ortamında sahte `localStorage` ile yüklenir; güvenlik yardımcıları, depolama ve geçiş, dil, ikon araçları, varsayılan içerik ve modül yükleme sırası test edilir.
