from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from model import predictor
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Glisemik Tahmin API - AI HealthTech",
    description="XGBoost tabanlı kişiselleştirilmiş kan şekeri tahmini ve Feedback Loop",
    version="1.0.0"
)

# React Arayüzü ile haberleşmesi için CORS ayarları
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Prodüksiyonda React uygulamasının URL'ine (localhost:3000) kısıtlanmalı
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictionRequest(BaseModel):
    age: int
    gender: str
    fastingSugar: float
    bmr: float
    sleepHours: float
    activityLevel: int
    bmi: float
    fastingInsulin: float
    hba1c: float
    carbs: float
    protein: float
    fat: float
    fiber: float

class FeedbackRequest(PredictionRequest):
    actualSugar: float

@app.post("/api/predict")
async def predict_sugar(data: PredictionRequest):
    """
    Kullanıcının demografik ve öğün verilerini alıp XGBoost modeli 
    üzerinden tokluk kan şekeri tahminini döndürür.
    """
    try:
        predictions = predictor.predict(data.dict())
        return {
            "durum": "basarili",
            "predicted_sugar": round(predictions.get("Ensemble", 0), 1),
            "algoritma": "Ensemble AI (XGBoost, RandomForest, GradientBoosting)",
            "detaylar": {
                "XGBoost": round(predictions.get("XGBoost", 0), 1),
                "RandomForest": round(predictions.get("RandomForest", 0), 1),
                "GradientBoosting": round(predictions.get("GradientBoosting", 0), 1),
                "LinearRegression": round(predictions.get("LinearRegression", 0), 1)
            },
            "mesaj": "Çoklu makine öğrenmesi algoritması (Ensemble) tahmini başarılı."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/feedback")
async def model_feedback(data: FeedbackRequest):
    """
    Kullanıcının gerçek ölçüm sonucunu alır ve hedef modelde 
    incremental learning (yeniden eğitim) gerçekleştirir.
    """
    try:
        features = data.dict()
        actual_sugar = features.pop("actualSugar")
        
        # Modeli bu yeni veri ile eğit (Incremental Learning - Geri Bildirim Döngüsü)
        predictor.incremental_learn(features, actual_sugar)
        
        return {
            "durum": "basarili",
            "mesaj": "Model yeni verilerle başarıyla güncellendi (Feedback Loop). Ağırlıklar (Weights) optimize edildi."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Geliştirme (Development) Ortamı için Çalıştırma Talimatı:
# 1. Terminali açın: `cd python_backend`
# 2. Gerekli kütüphaneleri yükleyin: `pip install -r requirements.txt`
# 3. Sunucuyu başlatın: `python -m uvicorn app:app --reload --port 8000`
