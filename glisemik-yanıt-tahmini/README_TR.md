# 🚀 Yapay Zeka Destekli Glisemik Yanıt Tahmin Sistemi

Saygıdeğer Hocam ve Değerli Jüri Üyeleri,

Bu proje, bireylerin öğün sonrası (postprandiyal) kan şekeri yanıtlarını tahmin etmek ve kişiselleştirilmiş beslenme önerilerine zemin hazırlamak amacıyla geliştirilmiş **uçtan uca (end-to-end) bir Sağlık-Teknoloji (HealthTech)** uygulamasıdır. Sistem sadece tahminde bulunmakla kalmaz, kullanıcıdan gelen gerçek ölçüm sonuçlarını (geri bildirimleri) alarak kendi kendini sürekli günceller.

---

## 🏗️ 1. Sistem Mimarisi ve Teknolojiler

Proje, güncel ve endüstri standardı iki ana mimariden oluşmaktadır:

1. **Ön Yüz (Frontend - React & TypeScript):**
   * Kullanıcının verileri girdiği, tahminleri ve biyobelirteç (biomarker) analizlerini gördüğü modern arayüzdür.
   * **Tailwind CSS** ile şık ve modern bir tasarım sağlanmış, **Recharts** kütüphanesi ile "İdealite Radar Grafiği", "Şeker Eğrisi (Area Chart)" ve "Model Optimizasyonu" grafikleri anlık olarak çizdirilmiştir.
2. **Arka Yüz & Yapay Zeka (Backend - Python & FastAPI):**
   * Arka planda yüksek performanslı bir makine öğrenmesi sunucusu çalışmaktadır. 
   * **XGBoost (Extreme Gradient Boosting)** algoritması kullanılarak veriler işlenir. XGBoost, yapısal klinik ve tabular verilerde en yüksek doğruluğu veren (Kaggle yarışmalarında en çok kazandıran) algoritmalardan biridir.

---

## 🧠 2. Makine Öğrenmesi ve "Sürekli Öğrenme" (Feedback Loop)

Sistemin en yenilikçi tarafı **Statik değil, Dinamik** olmasıdır. Standart modeller bir kez eğitilir ve öyle kalır. Ancak bu projede **Sürekli Öğrenme (Incremental Learning)** mimarisi kurgulanmıştır.

* **Başlangıç Eğitimi (Cold Start):** Eğer sistem ilk kez çalıştırılıyorsa ve elinde hiç veri yoksa, akademik literatüre (örneğin *Zeevi et al., Cell 2015*) dayalı olarak **1500 adet klinik sentetik veri** üretir ve başlangıç modelini ayağa kaldırır.
* **Geri Bildirim Döngüsü (Feedback Loop):** Hasta yemek yedikten 2 saat sonra gerçek kan şekeri değerini sisteme girer. Python sunucusu bu "Beklenen/Tahmin" ile "Gerçek" değer arasındaki farkı (Hatayı) hesaplar. XGBoost modelinin ağırlıklarını (`weights`) sadece bu yeni veriyi kullanarak **yeniden optimize eder**.
* Sonuç olarak sistem, zamanla o hastanın spesifik metabolizmasına "özel" (Personalized Medicine) hale gelir.

---

## 💾 3. Veriler Nereye Kaydediliyor? (Kritik Soru)

Sistemi kapattığınızda veya fişini çektiğinizde hiçbir zeka kaybı yaşanmaz. Veri kaydı iki boyutta incelenmelidir:

1. **Öğrenilmiş Zeka (Kalıcı Kayıt):** Kullanıcının gönderdiği her geri bildirim (gerçek şeker değeri), XGBoost modelini eğitir ve modelin yeni matematiksel ağırlıkları derhal `python_backend/glycemic_model.json` adlı dosyaya **sabit diske (Hard Drive)** yazılır. Sunucuyu kapatsanız da, aylarca açmasanız da model öğrendiği hasta metabolizmasını unutmaz. 
2. **Arayüzdeki Grafik Geçmişi (Geçici Kayıt):** Ön yüzdeki "Model Optimizasyon Grafiği" (kırmızı-yeşil çizgili tablo), şu an için React State (RAM/Bellek) üzerinde tutulmaktadır. Yani sayfayı yenilediğinizde ekrandaki grafik temizlenir. **Bunun sebebi:** Projenin bir demo formatında olmasıdır. Eğer ticari bir ürüne dönüştürülecek olsa, bu geçmiş veriler basit bir şekilde bir Veritabanına (Firebase, PostgreSQL veya MongoDB) bağlanarak kalıcı hale getirilebilir. Veritabanının olmaması modelin öğrenmesine engel değildir.

---

## 🧬 4. Modele Girilen Klinik Veriler ve Anlamları

Uygulamamız sıradan bir kalori sayacı değildir. Glisemik yanıtı etkileyen en temel biyobelirteçleri hesaba katar:

* **Açlık Kan Şekeri (mg/dL) & BMR:** Metabolizmanın temel enerji ihtiyacı ve sabah açlık anındaki durumu (Temel Belirleyici).
* **Vücut Kitle İndeksi (BMI):** Kilo/Boy² oranı. Yağ oranının insülin duyarlılığına etkisini ölçer.
* **HbA1c (%):** Hastanın son 3 aydaki ortalama kan şekeri seviyesidir. Diyabetin seyrini gösteren ana göstergedir.
* **Açlık İnsülini (mIU/L):** Pankreasın ne kadar yorulduğunu gösterir. Şeker normal olsa bile insülin yüksekse, hastada **İnsülin Direnci** var demektir ve yemek sonrası şekeri ani fırlayacaktır.
* **Uyku Süresi & Aktivite (Yaşam Tarzı):** Uyku eksikliği hücresel düzeyde insülin direncini akut olarak artırır. Aktivite ise kasların kandan glikozu çekmesini (insülinden bağımsız olarak) sağlar.
* **Makrolar (Karbonhidrat, Protein, Yağ, Lif):** Karbonhidrat şekeri hızla fırlatırken (Spike), Yağ ve Lif mide boşalımını geciktirerek şekerin kana karışmasını yavaşlatır ve stabilize eder.

---

## 🚀 5. Projeyi Çalıştırma (Demo Rehberi)

Projenin tam kapasiteyle çalışabilmesi için iki motorun (Back ve Front) aynı anda çalışması gerekir. Lütfen iki ayrı terminal açın:

**1. Terminal (Arka Plan Yapay Zeka Motoru):**
```bash
cd python_backend
pip install -r requirements.txt
python -m uvicorn app:app --reload --port 8000
```
*(Not: Sunucu ilk açıldığında `glycemic_model.json` dosyası yoksa, "Sentetik verilerle ilk model eğitiliyor" uyarısı verir ve 1500 hastalık bir tıp verisi uydurup kendini hazırlar. Modeli sıfırlamak isterseniz o JSON dosyasını silmeniz yeterlidir.)*

**2. Terminal (Ön Yüz Arayüzü):**
```bash
npm install
npm run dev
```

Tarayıcıdan `http://localhost:3000` adresine girerek sunumu başlatabilirsiniz.

---

## 📈 6. Gelecek Vizyonu ve Akademik Potansiyel (Future Work)

Bu proje şu anda "Sentetik" veriler üzerinde başlatılmıştır ancak mimarisi tamamen gerçek veri bilimi prensiplerine (Scikit-Learn, Pandas, XGBoost) göre inşa edilmiştir. Gelecek adımlarda şunlar hedeflenebilir:

1. **Gerçek Klinik Veri Seti (Dataset) Entegrasyonu:** Modelin başlangıç eğitimi, *Zeevi et al.* veri seti, *Kaggle Shanghai Diabetics* tablosu veya *NHANES* (National Health Survey) laboratuvar sonuçları gibi gerçek hasta CSV'leri sisteme okunarak yapılabilir.
2. **Kişisel Veritabanı:** Hastanın günlük girişlerinin saklandığı bir Firebase Data mimarisi kurulabilir.
3. **Akıllı Mobil Entegrasyon:** Giyilebilir teknolojilerle (Örn: Apple Watch veya Freestyle Libre Glikoz Monitörü) otomatik senkronizasyon sağlanabilir.

Saygılarımla,  
**Ziya Güner**
