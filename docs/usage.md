# Kullanım Kılavuzu

## Başlarken

1. Depoyu zip olarak indirin (**Code > Download ZIP**) ve bir klasöre çıkarın.
2. `welcomepage.html` dosyasına çift tıklayın; varsayılan tarayıcınızda açılır.
3. Sağ üstteki **dişli** simgesiyle ayarları, **kalem** simgesiyle düzenleme modunu açın.

## Açılış Sayfası Olarak Kullanma

1. `welcomepage.html` dosyasının tam yolunu not edin. Windows'ta örneğin `file:///C:/Users/<kullanici>/AISTA-Welcome-Page/welcomepage.html`, macOS ve Linux'ta `file:///home/<kullanici>/AISTA-Welcome-Page/welcomepage.html`.
2. Tarayıcı ayarlarında **Başlangıçta** bölümünde "Belirli bir sayfayı aç" seçeneğine veya ana sayfa ayarına bu yolu girin.

## Yeni Sekme Eklentisi Olarak Kurma (Chrome, Edge, Brave)

1. Proje klasörünü indirip çıkarın.
2. `chrome://extensions` adresini açın (Edge için `edge://extensions`, Brave için `brave://extensions`).
3. Sağ üstteki **Geliştirici modu** anahtarını açın.
4. **Paketlenmemiş öğe yükle** (Load unpacked) düğmesine tıklayın ve proje klasörünü seçin.
5. Yeni bir sekme açın; pano yeni sekmenin yerini alır.

Notlar:

- Eklenti klasörüne adı `_` ile başlayan dosya veya klasör koymayın; Chrome bunları yüklemeyi reddeder.
- Eklenti, açtığınız klasörün yolunu kimliği olarak kullanır. Klasörü taşırsanız eklentiyi yeniden yükleyin ve gerekirse yedeğinizi içe aktarın.
- Eklenti, çift tıklayarak açılan sayfadan ayrı bir depolama alanı kullanır. İki kullanım arasında veriyi taşımak için Dışa Aktar ve İçe Aktar'ı kullanın.

## Kısayol Ekleme ve Düzenleme

1. **Kalem** simgesine tıklayarak düzenleme modunu açın.
2. Yeni kısayol için ilgili koleksiyonun sonundaki **+** kutucuğuna, var olanı düzenlemek için kısayolun kendisine tıklayın.
3. Başlık, URL ve rengi girin. **Yeni sekmede aç** anahtarı yalnızca bu kısayol için geçerlidir.
4. **Kaydet**'e basın.
5. Sırayı değiştirmek için kısayolları sürükleyip bırakın.
6. İşiniz bitince kalem simgesine tekrar tıklayarak düzenleme modunu kapatın.

## İkon Seçme

Düzenleme penceresinde **Seç** düğmesine tıklayın:

- **İkonlar:** Arama kutusuna `çöp`, `mail`, `github` gibi Türkçe veya İngilizce bir kelime yazın ya da bir kategori seçin, ardından ikona tıklayın.
- **Özel kod:** [Font Awesome](https://fontawesome.com/search?o=r&m=free) sitesinde beğendiğiniz ücretsiz ikonun kodunu (`<i class="fa-solid fa-headphones"></i>`) kopyalayıp olduğu gibi yapıştırın ve **Uygula**'ya basın. Üst çubuktaki büyüteç simgesi de Font Awesome arama sayfasını açar.
- **Görselin:** Font Awesome'da bulunmayan bir marka için kendi logosunu yükleyin. Görsel 64x64 piksele küçültülür.

Son olarak düzenleme penceresinde **Kaydet**'e basın.

## Arka Planı Değiştirme

Ayarlar panelinde **Arka Plan Motoru** bölümünden birini seçin:

- **Dinamik Ambiyans:** Hareketli renkli ışık huzmeleri.
- **Düz Renk / Gradyan:** Kutuya `#101010` gibi bir renk veya `linear-gradient(...)` gibi bir CSS gradyanı yazın.
- **Duvar Kâğıdı:** Kutuya bir dosya yolu (`assets/images/background.jpg`) veya görsel URL'si yazın.

## Yedek Alma ve Geri Yükleme

- Ayarlar'daki **Dışa Aktar** (veya üst çubuktaki indirme simgesi) tüm kısayollarınızı, görevlerinizi, notlarınızı ve ayarlarınızı tek bir JSON dosyasına indirir.
- **İçe Aktar** ile bu dosyayı seçin, onay penceresinde geri yüklenecek alanları kontrol edin ve onaylayın.
- Tarayıcı verisini temizlemeden, bilgisayar değiştirmeden veya klasörü taşımadan önce yedek almanız önerilir.

## GitHub Pages ile Yayınlama

Proje tamamen statik olduğu için GitHub Pages ek işlem gerektirmez:

1. GitHub deponuzda **Settings > Pages** bölümüne gidin.
2. **Source** olarak **Deploy from a branch** seçin.
3. Branch olarak `main` ve klasör olarak `/ (root)` seçip kaydedin.
4. Birkaç dakika içinde `https://<kullanici-adi>.github.io/AISTA-Welcome-Page/welcomepage.html` adresinde yayına girer.

## Geliştirme

Uygulamayı kullanmak için hiçbir araç gerekmez. Kodu değiştirmek isteyenler için:

```
npm install            # Tailwind CSS'i kurar
npm run build:css      # HTML veya JS içindeki class'ları değiştirdiyseniz CSS'i yeniden derler
npm run watch:css      # Aynısını dosya değişikliklerini izleyerek yapar
npm test               # Birim testlerini çalıştırır (güncel bir Node sürümü gerekir)
npm run build:icons    # js/data/icons.js ikon indeksini yeniden üretir (Python, bir kez ağ gerekir)
```

- Stil kaynağı `src/input.css`, tema ayarları `tailwind.config.js` içindedir. `assets/css/tailwind.css` üretilmiş dosyadır, elle düzenlenmez.
- Yeni bir arayüz metni eklerken anahtarı hem `js/locales/tr.js` hem `js/locales/en.js` dosyasına ekleyin; testler iki sözlüğün eşit olmasını denetler.
- Yeni bir script dosyası `welcomepage.html` içinde doğru sıraya eklenmeli ve yüklenirken DOM'a dokunmamalıdır.
