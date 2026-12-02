# Özellik Referansı

AISTA Welcome Page'in tüm ekranları, düğmeleri ve ayarları.

## 1. Kısayol Koleksiyonları

| Koleksiyon | Konum | Düzenlenebilir alanlar | Ekleme/silme |
| :--- | :--- | :--- | :--- |
| **Üst Kısayol** | Sayfanın üstündeki ikon çubuğu | Başlık, ikon veya görsel, renk, URL, yeni sekmede aç | Var |
| **Alt Kısayol** | Sayfanın altındaki ikon ızgarası | Başlık, ikon veya görsel, renk, URL, yeni sekmede aç | Var |
| **Orta Widget** | Arama çubuğunun altındaki kartlar | Başlık, alt başlık, renk, URL, yeni sekmede aç | Var |
| **AI Widget** | Saatin sağındaki kutucuklar | Başlık, ikon veya görsel, renk, URL, yeni sekmede aç | Var |
| **Motor** | Arama çubuğunun altındaki düğmeler | Başlık, renk, URL, yeni sekmede aç | Var |
| **Hub** | Saatin yanındaki büyük kart | Başlık, alt başlık, renk, URL, yeni sekmede aç | Yok (tek kart) |

Hub başlığındaki ilk kelime normal renkte, geri kalanı vurgu renginde gösterilir (örneğin `AISTA WELCOME`). Alt çubukta `#00FF7F` rengindeki ikonlar normal modda sade gri görünür; düzenleme modunda gerçek renkleriyle gösterilir.

## 2. Düzenleme Modu

Üst çubuktaki **kalem** simgesi düzenleme modunu açar ve kapatır.

- Bir kısayola tıklamak bağlantıyı açmak yerine düzenleme penceresini açar.
- Her koleksiyonun sonunda bir **+** kutucuğu çıkar (Hub hariç).
- Düzenleme penceresindeki **çöp kutusu** öğeyi onay sorarak siler.
- Kısayollar kendi koleksiyonları içinde **sürükle-bırak** ile sıralanır; sıra anında kaydedilir.
- `Esc` tuşu en üstteki açık katmanı kapatır: onay penceresi, ikon seçici, düzenleme penceresi, ayarlar paneli.

## 3. İkon Seçici

Düzenleme penceresindeki ikon alanının altında bir önizleme kutusu ve **Seç** düğmesi bulunur. İkon sınıfı alanı görünür kalır; kodu bilen doğrudan yazabilir.

| Sekme | Ne yapar |
| :--- | :--- |
| **İkonlar** | Arama kutusu, kategori çipleri (Tümü, Genel, İş, Medya, Geliştirme, İletişim, Markalar) ve ikon ızgarası. Boş aramada 191 seçilmiş ikon görünür; arama yapıldığında Türkçe ve İngilizce anahtar kelimelerde ve 1856 ücretsiz ikonun adında aranır (en fazla 120 sonuç). Bir ikona tıklamak onu seçer. |
| **Özel kod** | `fa-solid fa-headphones` gibi bir sınıf ya da `<i class="fa-solid fa-headphones"></i>` gibi tam kod yapıştırılabilir; sınıf otomatik ayıklanır ve canlı önizleme gösterilir. Geçerli bir kod bulunamazsa uyarı çıkar ve hiçbir şey değişmez. |
| **Görselin** | PNG, JPG, WebP veya SVG yüklenir (en fazla 5 MB). Görsel 64x64 piksel PNG'ye küçültülür ve tarayıcıda saklanır. **Kaldır** görseli siler. |

İkon seçilince görsel temizlenir; görsel seçilince ikon yedek olarak korunur. Seçim, düzenleme penceresinde **Kaydet**'e basılana kadar kaydedilmez.

Arama örnekleri: `çöp` çöp kutusunu, `mail` zarfı, `github` GitHub logosunu bulur.

## 4. Arama Çubuğu

- İçinde nokta olan ve boşluk içermeyen bir giriş (`youtube.com`, `https://stalogic.net`) adres olarak açılır.
- Diğer her şey Google'da aranır.
- `Enter` veya kâğıt uçak simgesi aramayı başlatır.

## 5. Saat, Görevler ve Notlar

- **Saat:** 24 saat biçiminde, büyük ve neon efektli. Gün ve tarih seçili dile göre yazılır.
- **TASKBOARDZ:** **+** ile görev eklenir, göreve tıklamak tamamlandı olarak işaretler, çöp simgesi onay sorarak siler.
- **MOODBOARDZ:** **+** ile kısa not, fikir veya alıntı eklenir, çöp simgesi siler.

## 6. Ayarlar Paneli

Sağ üstteki **dişli** simgesi paneli açar.

| Bölüm | Ayar |
| :--- | :--- |
| **Arka Plan Motoru** | Dinamik Ambiyans (hareketli ışık huzmeleri), Düz Renk / Gradyan (CSS değeri), Duvar Kâğıdı (dosya yolu veya görsel URL'si). Seçim anında kaydedilir. |
| **Saat Görünümü** | Saat rengi: `#FF007A` gibi bir renk ya da CSS gradyanı. |
| **Dil** | Türkçe veya English. Sayfa yenilenmeden uygulanır. |
| **Link Davranışı** | Yeni sekmede aç: kısayollar, menü bağlantıları ve arama için genel varsayılan. Her kısayol ve menü bağlantısı bunu kendi ayarıyla ezebilir. |
| **Navigasyon Menüsü** | Üst menü grupları ve alt bağlantıları görsel editörle düzenlenir. **JSON Görünümünü Aç/Kapat** ile ham JSON da düzenlenebilir. |
| **Logo Özelleştirme** | Logo yolu (dosya yolu veya URL) ve 15-80 piksel arası yükseklik. Logo yüklenemezse yerine metin gösterilir. |
| **Veri Yedeği** | Dışa Aktar ve İçe Aktar. |

**KAYDET VE UYGULA** tüm alanları kaydeder ve paneli kapatır.

## 7. Yedekleme

- **Dışa Aktar:** Yalnızca bu uygulamanın verisini içeren `aista-welcome-page-backup-YYYY-MM-DD.json` dosyasını indirir. Üst çubuktaki indirme simgesi de aynı işi yapar.
- **İçe Aktar:** Bir yedek dosyası seçilir; geri yüklenecek ve atlanacak alanlar onay penceresinde listelenir. Onaydan sonra mevcut veriler güvenlik kopyasına alınır, yedek yazılır ve sayfa yenilenir.
- Eski sürümle alınmış yedekler de kabul edilir.

## 8. Tema

Üst çubuktaki **Mod** anahtarı açık ve koyu tema arasında geçiş yapar; seçim kaydedilir.

## 9. Dil Desteği

- İlk açılışta tarayıcı dili Türkçe ise arayüz Türkçe, değilse İngilizce açılır.
- Ayarlar'dan yapılan seçim kalıcıdır.
- Kullanıcı içeriği (kısayol adları, görevler, notlar, menü etiketleri) çevrilmez. İlk kurulumla gelen örnek görev ve not seçili dile göre gösterilir.
