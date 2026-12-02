[Türkçe](README.md) | [English](README.en.md)

# AISTA Welcome Page

**Tarayıcınızın yeni sekmesini kişisel bir kontrol paneline çeviren, tamamen çevrimdışı çalışan başlangıç sayfası. Kısayollar, görevler, notlar, saat ve arama tek bir cam görünümlü ekranda.**

![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-ff007a)
![Sürüm](https://img.shields.io/badge/s%C3%BCr%C3%BCm-3.0.0-00e5ff)
![Kurulum gerekmez](https://img.shields.io/badge/kurulum-gerekmez-00ff7f)
![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla-141413)

**[Canlı Demo: sta-logic.github.io/AISTA-Welcome-Page](https://sta-logic.github.io/AISTA-Welcome-Page/welcomepage.html)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./screenshots/awp-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="./screenshots/awp-light.png">
  <img alt="AISTA Welcome Page arayüz görünümü" src="./screenshots/awp-dark.png">
</picture>

> **Çift tıkla çalışır.** Kurulum yok, derleme yok, sunucu yok, Node.js veya Python yok. Klasörü indirin, `welcomepage.html` dosyasına çift tıklayın, hepsi bu.

AISTA Welcome Page, saf HTML, CSS ve Vanilla JavaScript ile yazılmış, tamamen istemci tarafında çalışan bir yeni sekme panosudur. Bilinçli olarak framework, CDN ve çalışma anında derleme adımı olmadan tasarlandı. Yazı tipleri ve ikonlar projeyle birlikte gelir; tüm verileriniz tarayıcınızın yerel depolamasında (`localStorage`) tutulur ve hiçbir sunucuya gönderilmez.

## Özellikler

- **Kısayol koleksiyonları:** Üst çubuk, alt çubuk, yapay zeka kutucukları, motor düğmeleri, orta widget'lar ve hub kutucuğu.
- **Düzenleme modu:** Kalem simgesiyle kısayol ekleyin, düzenleyin, silin ve sürükle-bırak ile kendi grubu içinde sıralayın.
- **İkon seçici:** Seçilmiş 191 ikon ve Font Awesome Free 6.4.0'ın tamamı içinde Türkçe veya İngilizce arama, `<i class="...">` kodunu olduğu gibi yapıştırma ve kendi PNG, JPG, WebP ya da SVG görselinizi yükleme.
- **Türkçe ve İngilizce arayüz:** Dil tarayıcıdan algılanır, Ayarlar'dan tek tıkla değiştirilir.
- **Arka plan motoru:** Dinamik ambiyans, düz renk veya gradyan, duvar kâğıdı. Varsayılan bir duvar kâğıdı hazır gelir.
- **Saat ve tarih, TASKBOARDZ ve MOODBOARDZ:** Büyük neon saat, kalıcı görev listesi ve hızlı notlar.
- **Akıllı arama çubuğu:** `youtube.com` gibi bir adres yazarsanız siteyi açar, diğer her şeyi Google'da arar.
- **Navigasyon menüsü editörü:** Üst menüyü görsel editörle veya ham JSON ile düzenleyin.
- **Link davranışı:** Genel "Yeni sekmede aç" ayarı ve kısayol bazında ezme seçeneği.
- **Yedekleme:** Yalnızca bu uygulamanın verisini dışa aktarır; eski sürümlerin yedeklerini de kabul eder.
- **Açık ve koyu mod.**

Tüm özelliklerin ayrıntıları için [Özellik Referansı](./docs/features.md) sayfasına bakabilirsiniz.

## Hızlı Başlangıç

Hemen denemek için [canlı demoyu](https://sta-logic.github.io/AISTA-Welcome-Page/welcomepage.html) açın. Kendi bilgisayarınızda üç kullanım şekli vardır:

1. **Çift tıklama:** Depoyu zip olarak indirin (**Code > Download ZIP**) ve klasöre çıkarın. Git kullanıyorsanız `git clone https://github.com/sta-logic/AISTA-Welcome-Page.git` de olur. Ardından `welcomepage.html` dosyasına çift tıklayın.
2. **Açılış sayfası:** Tarayıcı ayarlarında açılış sayfası veya ana sayfa olarak `welcomepage.html` dosyasının tam yolunu verin.
3. **Yeni sekme eklentisi (Chrome, Edge, Brave):** `chrome://extensions` (Edge için `edge://extensions`) sayfasında **Geliştirici modu**'nu açın, **Paketlenmemiş öğe yükle** ile proje klasörünü seçin. Artık her yeni sekmede pano açılır.

Adım adım anlatım için [Kullanım Kılavuzu](./docs/usage.md) sayfasına bakın.

> **Tamamen çevrimdışı:** Tailwind CSS önceden derlenmiş olarak, Font Awesome ve yazı tipleri yerel dosyalar olarak gelir. Sayfa açılırken hiçbir CDN'e veya internete istek gönderilmez.

## Teknoloji

Çekirdek saf HTML5 ve düz script dosyalarına bölünmüş ES6+ JavaScript'tir; framework yoktur. Modüller `window.AWP` nesnesi üzerinden haberleşir ve `file://` altında da çalışsın diye ES module ve `fetch` kullanılmaz.

- [Tailwind CSS](https://tailwindcss.com): önceden derlenmiş tek bir CSS dosyası olarak
- [Font Awesome Free 6.4.0](https://fontawesome.com): yerel CSS ve webfont dosyaları
- [Inter](https://github.com/rsms/inter) ve [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) yazı tipleri (SIL OFL 1.1)

Lisans bilgileri [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md) dosyasındadır.

## Proje Yapısı

```
AISTA-Welcome-Page/
├── welcomepage.html             # Uygulamanın giriş noktası ve arayüz iskeleti
├── manifest.json                # Chrome/Edge/Brave yeni sekme eklentisi tanımı (MV3)
├── favicon.png                  # Uygulama ikonu
├── assets/
│   ├── css/                     # Derlenmiş Tailwind, Font Awesome ve yazı tipi CSS'leri
│   ├── fonts/                   # Inter ve JetBrains Mono woff2 dosyaları
│   ├── webfonts/                # Font Awesome woff2 dosyaları
│   └── images/                  # Logo ve varsayılan duvar kâğıdı
├── js/
│   ├── core.js                  # Güvenlik yardımcıları (kaçış, URL ve renk denetimi)
│   ├── storage.js               # localStorage, eski sürümden geçiş, yedek okuma/yazma
│   ├── i18n.js                  # Dil algılama ve çeviri motoru
│   ├── locales/                 # tr.js ve en.js sözlükleri
│   ├── data/icons.js            # Üretilmiş ikon indeksi
│   ├── icon-utils.js            # İkon arama, kod ayıklama, görsel küçültme
│   ├── icon-picker.js           # Üç sekmeli ikon seçici
│   ├── render.js                # Kısayol, görev ve not çizimi
│   ├── settings.js              # Ayarlar paneli, arka plan, logo, dil
│   ├── main.js                  # Olay bağlama ve başlatma
│   └── ...                      # dialogs, edit-modal, dragdrop, menu-editor, backup, clock vb.
├── docs/
│   ├── overview.md              # Mimari, modüller ve localStorage şeması
│   ├── features.md              # Özellik referansı
│   └── usage.md                 # Adım adım kullanım kılavuzu
├── screenshots/                 # Arayüz ekran görüntüleri
├── src/input.css                # Tailwind kaynak stili
├── scripts/                     # İkon indeksi, yazı tipi ve ikon güncelleme script'leri
├── tests/                       # Node test çalıştırıcısı ile birim testleri
├── CHANGELOG.md                 # Sürüm değişiklik günlüğü
├── LICENSE                      # MIT Lisansı
└── THIRD-PARTY-NOTICES.md       # Üçüncü taraf lisansları ve marka varlıkları
```

`src/`, `scripts/`, `tests/` ve `package.json` yalnızca geliştirme içindir; uygulamayı kullanmak için gerekmez.

## Dokümantasyon

1. [Mimari ve Genel Bakış](./docs/overview.md): modüller, yükleme sırası, `localStorage` anahtarları, eski sürümden geçiş ve yedek dosya biçimi.
2. [Özellik Referansı](./docs/features.md): koleksiyonlar, düzenleme modu, ikon seçici, ayarlar ve yedekleme ayrıntıları.
3. [Kullanım Kılavuzu](./docs/usage.md): kurulum yolları, kısayol ve ikon ekleme, yedekleme ve geliştirme.

## Gizlilik

Verileriniz cihazınızdan çıkmaz. Varsayılan ayarlarla sayfa açılırken hiçbir ağ isteği yapılmaz; yalnızca sizin tetiklediğiniz iki durum vardır: arama yaptığınızda Google'a gidilmesi ve tıkladığınız bağlantılar. Tek istisna sizin seçtiğiniz uzak adreslerdir: duvar kâğıdını veya logoyu bir https görsel adresine yönlendirirseniz tarayıcı o görseli sayfa yüklenirken getirir. Tarayıcı verisini temizlemeden önce Ayarlar'daki **Dışa Aktar** ile yedek almanız önerilir.

## Lisans

Kod [MIT Lisansı](./LICENSE) kapsamında dağıtılır. Telif hakkı (c) 2026 Stalogic. Marka varlıkları (logo ve favicon) ile varsayılan duvar kâğıdı (`assets/images/background.jpg`) MIT kapsamı dışındadır; ayrıntılar [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md) dosyasındadır.

## İletişim

- Web: [stalogic.net](https://stalogic.net)
- E-posta: [contact@stalogic.net](mailto:contact@stalogic.net)
