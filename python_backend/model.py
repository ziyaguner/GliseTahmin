import numpy as np
import pandas as pd
from xgboost import XGBRegressor
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.linear_model import LinearRegression
import joblib
import os

MODELS_PATH = "glycemic_models.pkl"

class GlycemicPredictor:
    def __init__(self):
        self.models = {
            "XGBoost": XGBRegressor(n_estimators=100, learning_rate=0.1, max_depth=5, random_state=42),
            "RandomForest": RandomForestRegressor(n_estimators=100, max_depth=7, random_state=42),
            "GradientBoosting": GradientBoostingRegressor(n_estimators=100, learning_rate=0.1, max_depth=5, random_state=42),
            "LinearRegression": LinearRegression()
        }
        self.is_trained = False
        self._load_or_init()

    def _load_or_init(self):
        if os.path.exists(MODELS_PATH):
            self.models = joblib.load(MODELS_PATH)
            self.is_trained = True
            print("Mevcut modeller (XGBoost, RandomForest, GradientBoosting, LinearRegression) yüklendi.")
        else:
            print("Modeller bulunamadı, başlangıç modelleri eğitiliyor (Sentetik Veri)...")
            self._train_with_synthetic_data()

    def _train_with_synthetic_data(self):
        """Modelin başlangıçta boş kalmaması için mantıklı klinik verilere dayalı sentetik veri seti oluşturup eğitir."""
        np.random.seed(42)
        n_samples = 1500
        
        # Sentetik Özellikler (Features)
        age = np.random.randint(18, 80, n_samples)
        gender = np.random.choice([0, 1], n_samples) # 0: Kadın, 1: Erkek
        fasting_sugar = np.random.normal(105, 15, n_samples) # Açlık kan şekeri (ortalama 105)
        bmr = np.random.normal(1600, 300, n_samples)
        sleep_hours = np.random.normal(7, 1.5, n_samples) # Uyku Süresi
        activity_level = np.random.randint(1, 6, n_samples) # Aktivite (1-5)
        bmi = np.random.normal(26, 5, n_samples) # BMI (Vücut kitle indeksi)
        fasting_insulin = np.random.normal(10, 5, n_samples) # Açlık insülin düzeyi (mIU/L)
        hba1c = np.random.normal(5.7, 0.8, n_samples) # HbA1c (yüzde)
        carbs = np.random.normal(50, 20, n_samples)
        protein = np.random.normal(25, 10, n_samples)
        fat = np.random.normal(20, 10, n_samples)
        fiber = np.random.normal(8, 4, n_samples)

        # Tüm verilerin anlamlı ve pozitif olmasını sağlayalım
        fasting_sugar = np.clip(fasting_sugar, 70, 250)
        sleep_hours = np.clip(sleep_hours, 3, 14)
        bmi = np.clip(bmi, 15, 50)
        fasting_insulin = np.clip(fasting_insulin, 2, 40)
        hba1c = np.clip(hba1c, 4.0, 12.0)
        carbs = np.clip(carbs, 0, 150)
        protein = np.clip(protein, 0, 100)
        fat = np.clip(fat, 0, 100)
        fiber = np.clip(fiber, 0, 50)

        # Hedef Değişken: 2 Saatlik Tokluk Şekeri Simülasyonu
        # Karbonhidrat artırır, lif ve protein ani çıkışları yavaşlatır.
        base_sugar = fasting_sugar
        carb_effect = carbs * 1.5
        fiber_effect = fiber * 1.2
        protein_effect = protein * 0.3
        
        # Yaşam Tarzı Etkisi (Uyku ve Aktivite - Zeevi et al. 2015 baz alınmıştır)
        sleep_effect = (8 - sleep_hours) * 1.5 # Az uyku şekeri (insülin direncini) artırır
        activity_effect = activity_level * 2.5 # Hareketli olmak şekeri düşürür
        
        # Yaş ve cinsiyete bağlı ufak değişimler
        age_effect = (age / 50) * 2 

        # İnsülin direnci ve diyabet göstergelerinin etkisi
        insulin_resistance_effect = (fasting_insulin - 10) * 1.5 # Yüksek insülin, yüksek direnç
        bmi_effect = (bmi - 25) * 1.2
        hba1c_effect = (hba1c - 5.5) * 5
        
        # Toplam Kan Şekeri Yanıtı (Biraz noise/gürültü ekliyoruz ki tamamen lineer olmasın)
        actual_sugar = base_sugar + carb_effect - fiber_effect - protein_effect + age_effect + sleep_effect - activity_effect + insulin_resistance_effect + bmi_effect + hba1c_effect
        actual_sugar += np.random.normal(0, 10, n_samples) # Gürültü (Noise)
        
        actual_sugar = np.clip(actual_sugar, 70, 400) # Gerçekçi sınırlar

        # Pandas DataFrame oluşturma
        X = pd.DataFrame({
            'age': age,
            'gender': gender,
            'fastingSugar': fasting_sugar,
            'bmr': bmr,
            'sleepHours': sleep_hours,
            'activityLevel': activity_level,
            'bmi': bmi,
            'fastingInsulin': fasting_insulin,
            'hba1c': hba1c,
            'carbs': carbs,
            'protein': protein,
            'fat': fat,
            'fiber': fiber
        })
        y = pd.Series(actual_sugar)

        # Model Eğitimi
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        for name, model in self.models.items():
            model.fit(X_train, y_train)
            print(f"{name} modeli başarıyla eğitildi.")
            
        self.is_trained = True
        joblib.dump(self.models, MODELS_PATH)
        print("Tüm Çoklu Algoritma modelleri eğitildi ve kaydedildi (Ensemble Ready).")

    def predict(self, features: dict) -> dict:
        """Yeni bir hasta/öğün girdisi için bütün modellerin kan şekeri tahmini"""
        df = pd.DataFrame([features])
        
        if 'gender' in df.columns:
            df['gender'] = df['gender'].map({'kadin': 0, 'erkek': 1}).fillna(df['gender'])
            
        if not self.is_trained:
            return {"Ensemble": 0.0}
            
        predictions = {}
        for name, model in self.models.items():
            pred_val = float(model.predict(df)[0])
            # Linear Regression için limitler koyalım ki absürt değerler (örn 700) çıkmasın
            if name == "LinearRegression":
                pred_val = np.clip(pred_val, 70, 400)
            predictions[name] = pred_val
            
        # Ensemble ortalaması: XGBoost, Random Forest, ve Gradient Boosting baz alınıyor (LR çok sapabilir)
        ensemble = (predictions["XGBoost"] + predictions["RandomForest"] + predictions["GradientBoosting"]) / 3.0
        predictions["Ensemble"] = ensemble
        
        return predictions

    def incremental_learn(self, features: dict, actual_sugar: float):
        """Incremental Learning (Feedback Loop) - Mevcut modelleri yeni veriyle günceller"""
        if not self.is_trained:
            return
            
        df = pd.DataFrame([features])
        if 'gender' in df.columns:
            df['gender'] = df['gender'].map({'kadin': 0, 'erkek': 1}).fillna(df['gender'])
            
        # Çoklu algoritmalarda "incremental" nativ olarak zor olabilir (RF, LR, vs.)
        # Bu sorunu aşmak (ve aşırı ezberlemeyi / catastrophic forgetting engellemek) için:
        # En iyi tekniklerden biri olan Sentetik + Yeni Veri (Ağırlaştırılmış) harmanlama stratejisini kullanıyoruz.
        
        print("Model geri bildirim (feedback) döngüsü tetiklendi. Sentetik ve Yeni veri birleştiriliyor...")
        try:
            # 1. Aynı dağılımlı veriyi kısa yoldan tekrar oluşturalım:
            np.random.seed(1)
            n_samples = 200
            X_syn = pd.DataFrame({
                'age': np.random.randint(18, 80, n_samples),
                'gender': np.random.choice([0, 1], n_samples),
                'fastingSugar': np.clip(np.random.normal(105, 15, n_samples), 70, 250),
                'bmr': np.random.normal(1600, 300, n_samples),
                'sleepHours': np.clip(np.random.normal(7, 1.5, n_samples), 3, 14),
                'activityLevel': np.random.randint(1, 6, n_samples),
                'bmi': np.clip(np.random.normal(26, 5, n_samples), 15, 50),
                'fastingInsulin': np.clip(np.random.normal(10, 5, n_samples), 2, 40),
                'hba1c': np.clip(np.random.normal(5.7, 0.8, n_samples), 4.0, 12.0),
                'carbs': np.clip(np.random.normal(50, 20, n_samples), 0, 150),
                'protein': np.clip(np.random.normal(25, 10, n_samples), 0, 100),
                'fat': np.clip(np.random.normal(20, 10, n_samples), 0, 100),
                'fiber': np.clip(np.random.normal(8, 4, n_samples), 0, 50)
            })
            y_syn = pd.Series(np.clip((X_syn['fastingSugar'] + X_syn['carbs']*1.5 - X_syn['fiber']*1.2 + (X_syn['hba1c']-5.5)*5), 70, 400))
            
            # Geri bildirimi 10 kat "Ağır" (Oversample) ekle
            df_repeated = pd.concat([df]*10, ignore_index=True)
            y_repeated = pd.Series([actual_sugar]*10)
            
            # Kolon siralamalarini esitle
            df_repeated = df_repeated[X_syn.columns]
            
            X_combined = pd.concat([X_syn, df_repeated], ignore_index=True).astype(float)
            y_combined = pd.concat([y_syn, y_repeated], ignore_index=True).astype(float)
            
            for name, model in self.models.items():
                model.fit(X_combined, y_combined)
                
            joblib.dump(self.models, MODELS_PATH)
            print("Tüm modeller yeni veriye göre başarıyla optimize edildi!")
        except Exception as e:
            print(f"Incremental learning hatasi: {e}")
            raise e

predictor = GlycemicPredictor()
