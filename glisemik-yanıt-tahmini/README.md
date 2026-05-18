<div align="center">
  
<a href="#">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=10B981&height=250&section=header&text=Glisemik%20Yanıt%20Tahmini&fontSize=50&fontColor=ffffff&desc=Yapay%20Zeka%20Destekli%20Kişiselleştirilmiş%20HealthTech%20Sistemi&descSize=20&descAlignY=75&animation=twinkling" width="100%">
</a>

<br/>

**Uçtan Uca (End-to-End) Sağlık Teknolojisi | Sürekli Öğrenen AI Modeli**

Bireylerin öğün sonrası (postprandiyal) kan şekeri yanıtlarını tahmin etmek ve kişiselleştirilmiş beslenme önerilerine zemin hazırlamak amacıyla geliştirilmiş **yapay zeka destekli** bir modern sağlık (HealthTech) uygulamasıdır.

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/Backend-FastAPI%20%2B%20Python-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/AI_Engine-XGBoost-1E90FF?style=for-the-badge&logo=scikit-learn&logoColor=white" alt="XGBoost">
</p>

</div>

---

## 🚀 Proje Hakkında (Sistem Mimarisi)

Bu proje, kullanıcının glisemik yanıtlarını yalnızca statik bir şekilde tahmin etmekle kalmaz, kullanıcıdan gelen gerçek ölçüm sonuçlarını (geri bildirimleri) alarak **kendi kendini sürekli günceller (Sürekli Öğrenme / Incremental Learning)**. 

### 1. Ön Yüz (Frontend)
- **Teknolojiler:** React, TypeScript, Tailwind CSS, Vite.
- **Tasarım & UI:** Tailwind CSS ile şık ve modern arayüz tasarımı. **Recharts** kullanılarak "İdealite Radar Grafiği", "Şeker Eğrisi" ve "Model Optimizasyonu" anlık olarak çizdirilir.

### 2. Arka Yüz & Yapay Zeka (Backend)
- **Teknolojiler:** Python, FastAPI, XGBoost.
- **Model Gücü:** Klinik ve tabular verilerde en yüksek doğruluğu sağlayan **XGBoost (Extreme Gradient Boosting)** algoritması kullanılmıştır.

---

## 📸 Ekran Görüntüleri (Arayüz)

<div align="center">
  <table>
    <tr>
      <td align="center"><b>Ana Kontrol Paneli (Dashboard)</b></td>
    </tr>
    <tr>
      <td><img src="screenshot_main.png" alt="Dashboard Görünümü" width="100%"></td>
    </tr>
    <tr>
      <td align="center"><b>Analiz ve Grafikler</b></td>
    </tr>
    <tr>
      <td><img src="screenshot_hero.png" alt="Analiz Grafikleri" width="100%"></td>
    </tr>
  </table>
</div>

---

## 🧠 Makine Öğrenmesi & Geri Bildirim Döngüsü

Sistemin en yenilikçi tarafı **Dinamik** olmasıdır. Standart modeller bir kez eğitilir ve öyle kalır. Ancak bu projede model her yeni geri bildirimde yeniden şekillenir.

1. 🟢 **Başlangıç Eğitimi (Cold Start):** Eğer sistem ilk kez çalıştırılıyorsa, literatüre (Örn: *Zeevi et al., Cell 2015*) dayalı olarak **1500 adet klinik sentetik veri** ile ilk öğrenimini tamamlar.
2. 🔄 **Geri Bildirim Döngüsü (Feedback Loop):** Hasta yemek yedikten 2 saat sonra gerçek kan şekeri değerini girer. Model aradaki hatayı hesaplayarak kendi ağırlıklarını (`weights`) günceller.
3. 🎯 **Kişiselleştirilmiş Tıp (Personalized Medicine):** Zamanla sistem, kullanıcının spesifik metabolizmasına %100 uyum sağlar. Modelin yeni zekası `python_backend/glycemic_model.json` içerisine kalıcı olarak kaydedilir.

---

## 🧬 Modele Girilen Klinik Biyobelirteçler

Bu sistem sıradan bir kalori sayacı değil, derin bir biyobelirteç analizcisidir:
* **Açlık Kan Şekeri & BMR:** Metabolizmanın temel enerji ihtiyacı.
* **Vücut Kitle İndeksi (BMI):** Yağ oranının insülin duyarlılığına etkisi.
* **HbA1c (%):** Son 3 aylık ortalama kan şekeri seviyesi (diyabetin ana göstergesi).
* **Açlık İnsülini:** Pankreas yorgunluğu ve İnsülin Direnci analizi.
* **Uyku & Aktivite:** Hücresel bazda insülin duyarlılığını etkileyen yaşam tarzı faktörleri.
* **Makrolar:** Karbonhidrat, Protein, Yağ ve Lif oranlarının sindirim ve kana karışım hızları.

---

## ⚙️ Kurulum ve Çalıştırma Rehberi

Projenin tam kapasiteyle çalışabilmesi için iki motorun (Back ve Front) aynı anda çalıştırılması gerekir. 

### 1. Arka Plan Yapay Zeka Motoru (Backend)
Yeni bir terminal açın ve sırasıyla çalıştırın:
```bash
cd python_backend
pip install -r requirements.txt
python -m uvicorn app:app --reload --port 8000
```
*(Not: Sunucu ilk açıldığında 1500 hastalık sentetik veri ile kendi modelini eğitir. Sıfırlamak için `glycemic_model.json` dosyasını silebilirsiniz.)*

### 2. Ön Yüz Arayüzü (Frontend)
Ayrı bir terminal daha açın ve sırasıyla çalıştırın:
```bash
# Ana dizinde olduğunuzdan emin olun
npm install
npm run dev
```
Tarayıcınızdan `http://localhost:3000` adresine giderek sistemi kullanmaya başlayabilirsiniz.

---

## 📈 Gelecek Vizyonu (Future Work)

1. **Gerçek Klinik Veri Seti Entegrasyonu:** *NHANES* (National Health Survey) laboratuvar sonuçları gibi gerçek hasta CSV'leri entegrasyonu.
2. **Kişisel Veritabanı:** Hastanın günlük girişlerinin saklandığı bir Firebase Data mimarisi.
3. **Akıllı Mobil Entegrasyon:** Giyilebilir teknolojilerle (Örn: Apple Watch veya Freestyle Libre) otomatik anlık senkronizasyon.

<br>
<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=10B981&height=100&section=footer" width="100%"/>
  <p><i>"Veri yalan söylemez, modeller sapabilir. Biz de sapmaları gerçek zamanlı düzeltiriz."</i></p>
</div>
