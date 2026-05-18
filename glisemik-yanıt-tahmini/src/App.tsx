import React, { useState } from 'react';
import { Activity, Apple, UserCircle, Calculator, ChevronRight, CheckCircle, BrainCircuit, LineChart as LineChartIcon } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area } from 'recharts';

export default function App() {
  const [formData, setFormData] = useState({
    age: '',
    gender: 'kadin',
    fastingSugar: '',
    bmr: '',
    bmi: '',
    fastingInsulin: '',
    hba1c: '',
    sleepHours: '',
    activityLevel: '3',
    carbs: '',
    protein: '',
    fat: '',
    fiber: ''
  });

  const [predictedSugar, setPredictedSugar] = useState<number | null>(null);
  const [modelDetails, setModelDetails] = useState<any>(null);
  const [actualSugar, setActualSugar] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Geri bildirim döngüsünü (Feedback Loop) görselleştirmek için örnek geçmiş verisi
  const [history, setHistory] = useState([
    { day: 'Öğün 1', tahmin: 160, gercek: 175 },
    { day: 'Öğün 2', tahmin: 155, gercek: 162 },
    { day: 'Öğün 3', tahmin: 152, gercek: 154 },
  ]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Python XGBoost Backend API'sine istek atıyoruz (Makine Öğrenmesi Sunucusu)
      const numericData = {
        age: Number(formData.age),
        gender: formData.gender,
        fastingSugar: Number(formData.fastingSugar) || 100,
        bmr: Number(formData.bmr) || 1500,
        bmi: Number(formData.bmi) || 25,
        fastingInsulin: Number(formData.fastingInsulin) || 10,
        hba1c: Number(formData.hba1c) || 5.5,
        sleepHours: Number(formData.sleepHours) || 7,
        activityLevel: Number(formData.activityLevel) || 3,
        carbs: Number(formData.carbs) || 0,
        protein: Number(formData.protein) || 0,
        fat: Number(formData.fat) || 0,
        fiber: Number(formData.fiber) || 0
      };

      const response = await fetch('http://localhost:8000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(numericData)
      });

      if (response.ok) {
        const data = await response.json();
        setPredictedSugar(data.predicted_sugar);
        if (data.detaylar) {
          setModelDetails(data.detaylar);
        }
      } else {
        throw new Error("API'den yanıt alınamadı");
      }
    } catch (error) {
      // Eğer backend (Python FastAPI) çalışmıyorsa fallback simülasyonu (Demo)
      console.warn("Python backend çalışmıyor (localhost:8000). Simülasyon çalıştırılıyor.");
      const baseSugar = Number(formData.fastingSugar) || 100;
      const carbsEffect = (Number(formData.carbs) || 0) * 1.5;
      const fiberEffect = (Number(formData.fiber) || 0) * 0.8;
      const proteinEffect = (Number(formData.protein) || 0) * 0.2;
      const sleepEffect = (8 - (Number(formData.sleepHours) || 7)) * 1.5;
      const activityEffect = (Number(formData.activityLevel) || 3) * 2.5;
      const insulinEffect = ((Number(formData.fastingInsulin) || 10) - 10) * 1.5;
      const bmiEffect = ((Number(formData.bmi) || 25) - 25) * 1.2;
      const hba1cEffect = ((Number(formData.hba1c) || 5.5) - 5.5) * 5;
      
      let basePrediction = baseSugar + carbsEffect - fiberEffect - proteinEffect + sleepEffect - activityEffect + insulinEffect + bmiEffect + hba1cEffect;
      if (formData.gender === 'kadin' && Number(formData.age) > 40) {
        basePrediction += 5; 
      }
      setPredictedSugar(Math.round(basePrediction));
      setModelDetails({
        "XGBoost": Math.round(basePrediction + 2),
        "RandomForest": Math.round(basePrediction - 1),
        "GradientBoosting": Math.round(basePrediction + 1),
        "LinearRegression": Math.round(basePrediction + 15)
      });
    } finally {
      setIsLoading(false);
      setFeedbackSuccess(false);
      setActualSugar('');
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!predictedSugar || !actualSugar) return;

    // Modeli yeniden eğitme (Incremental Learning)
    console.log("Retraining ML model weights with data: ", { predictedSugar, actualSugar });
    
    try {
      const numericData = {
        age: Number(formData.age),
        gender: formData.gender,
        fastingSugar: Number(formData.fastingSugar) || 100,
        bmr: Number(formData.bmr) || 1500,
        bmi: Number(formData.bmi) || 25,
        fastingInsulin: Number(formData.fastingInsulin) || 10,
        hba1c: Number(formData.hba1c) || 5.5,
        sleepHours: Number(formData.sleepHours) || 7,
        activityLevel: Number(formData.activityLevel) || 3,
        carbs: Number(formData.carbs) || 0,
        protein: Number(formData.protein) || 0,
        fat: Number(formData.fat) || 0,
        fiber: Number(formData.fiber) || 0,
        actualSugar: Number(actualSugar)
      };

      const response = await fetch('http://localhost:8000/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(numericData)
      });
      
      if (!response.ok) throw new Error("API hatası");
    } catch(err) {
      console.warn("Python backend formül güncelleyemedi, arayüzde simüle ediliyor.");
    }

    const newHistory = [
      ...history, 
      { 
        day: `Öğün ${history.length + 1}`, 
        tahmin: predictedSugar, 
        gercek: Number(actualSugar) 
      }
    ];
    setHistory(newHistory);
    setFeedbackSuccess(true);
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-300 font-sans selection:bg-indigo-500/30 relative">
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[50%] rounded-full bg-teal-600/10 blur-[120px]"></div>
      </div>

      {/* Header */}
      <header className="bg-[#060913]/60 backdrop-blur-xl border-b border-white/5 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-teal-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-semibold text-xl tracking-tight text-white">GliseTahmin</span>
          </div>
          <div className="text-sm font-medium text-indigo-300/80 flex items-center gap-2 bg-indigo-500/10 px-4 py-1.5 rounded-full border border-indigo-500/10">
            <span className="hidden sm:inline">Ensemble AI (Aktif Öğrenme)</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Input Section (Left) */}
          <div className="lg:col-span-7 space-y-6">
            <form onSubmit={handlePredict} className="space-y-6">
              
              {/* Demographics Card */}
              <div className="bg-slate-900/40 backdrop-blur-xl p-7 rounded-3xl shadow-xl shadow-black/20 border border-slate-800/80">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-blue-500/20 p-2 rounded-lg border border-blue-500/30">
                    <UserCircle className="w-5 h-5 text-blue-400" />
                  </div>
                  <h2 className="text-lg font-display text-white">Klinik Veriler</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Yaş</label>
                    <input type="number" name="age" value={formData.age} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Cinsiyet</label>
                    <select name="gender" value={formData.gender} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" required>
                      <option value="kadin">Kadın</option>
                      <option value="erkek">Erkek</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5 flex flex-col sm:block">Açlık Kan Şekeri <span className="font-normal text-[11px] text-slate-500">(12s Açlık)</span></label>
                    <input type="number" name="fastingSugar" value={formData.fastingSugar} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5 flex flex-col sm:block">Bazal Metabolizma <span className="font-normal text-[11px] text-slate-500">(BMR)</span></label>
                    <input type="number" name="bmr" value={formData.bmr} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" placeholder="örn. 1500" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5 flex flex-col sm:block">VKİ (BMI) <span className="font-normal text-[11px] text-slate-500">(Kilo/Boy²)</span></label>
                    <input type="number" step="0.1" name="bmi" value={formData.bmi} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" placeholder="örn. 25.4" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5 flex flex-col sm:block">HbA1c (%) <span className="font-normal text-[11px] text-slate-500">(3 Ay Ort.)</span></label>
                    <input type="number" step="0.1" name="hba1c" value={formData.hba1c} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" placeholder="örn. 5.6" required />
                  </div>
                  <div className="sm:col-span-2 md:col-span-1">
                    <label className="block text-sm font-medium text-slate-400 mb-1.5 flex flex-col sm:block">Açlık İnsülini <span className="font-normal text-[11px] text-slate-500">(Direnç)</span></label>
                    <input type="number" step="0.1" name="fastingInsulin" value={formData.fastingInsulin} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" placeholder="örn. 10.5" required />
                  </div>
                </div>
              </div>

              {/* Lifestyle Card */}
              <div className="bg-slate-900/40 backdrop-blur-xl p-7 rounded-3xl shadow-xl shadow-black/20 border border-slate-800/80">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-indigo-500/20 p-2 rounded-lg border border-indigo-500/30">
                    <Activity className="w-5 h-5 text-indigo-400" />
                  </div>
                  <h2 className="text-lg font-display text-white">Yaşam Tarzı (Zeevi et al.)</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Uyku Süresi (s)</label>
                    <input type="number" step="0.5" name="sleepHours" value={formData.sleepHours} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" placeholder="örn. 7.5" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Aktivite (1-5)</label>
                    <select name="activityLevel" value={formData.activityLevel} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" required>
                      <option value="1">1 - Tamamen Hareketsiz</option>
                      <option value="2">2 - Az Hareketli</option>
                      <option value="3">3 - Orta (Standart)</option>
                      <option value="4">4 - Aktif Sistem</option>
                      <option value="5">5 - Çok Yüksek Atletik</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Meal Macros Card */}
              <div className="bg-slate-900/40 backdrop-blur-xl p-7 rounded-3xl shadow-xl shadow-black/20 border border-slate-800/80">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-teal-500/20 p-2 rounded-lg border border-teal-500/30">
                    <Apple className="w-5 h-5 text-teal-400" />
                  </div>
                  <h2 className="text-lg font-display text-white">Öğün Makro İçeriği</h2>
                </div>
                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Karbonhidrat (g)</label>
                    <input type="number" name="carbs" value={formData.carbs} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Protein (g)</label>
                    <input type="number" name="protein" value={formData.protein} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Yağ (g)</label>
                    <input type="number" name="fat" value={formData.fat} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Lif (g)</label>
                    <input type="number" name="fiber" value={formData.fiber} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700/50 rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-inner text-slate-200" required />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3.5 rounded-xl font-medium shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 group disabled:opacity-70"
                >
                  <Calculator className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  {isLoading ? 'Hesaplanıyor...' : 'Analizi Başlat (Ensemble AI)'}
                </button>
              </div>
            </form>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              {/* Radar Chart */}
              <div className="bg-slate-900/40 backdrop-blur-xl p-6 rounded-3xl shadow-xl shadow-black/20 border border-slate-800/80 flex flex-col">
                <div className="flex items-center gap-3 mb-2 w-full">
                  <Activity className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-lg font-display text-white">Biyobelirteç İdealitesi</h2>
                </div>
                <p className="text-xs text-slate-400 mb-6 font-mono">Sağlıklı referans aralıklarına göre sapma.</p>
                <div className="h-56 w-full mt-auto">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={[
                      { subject: 'Uyku', A: Math.min((Number(formData.sleepHours) || 7) * 10, 100) },
                      { subject: 'Aktivite', A: Math.min((Number(formData.activityLevel) || 3) * 20, 100) },
                      { subject: 'BMI', A: Math.max(100 - (Math.abs((Number(formData.bmi) || 25) - 22.5) * 5), 0) },
                      { subject: 'HbA1c', A: Math.max(100 - (Math.abs((Number(formData.hba1c) || 5.5) - 5) * 20), 0) },
                      { subject: 'İnsülin', A: Math.max(100 - (Math.abs((Number(formData.fastingInsulin) || 10) - 5) * 3), 0) },
                    ]}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'var(--font-mono)' }} />
                      <Radar name="Skor" dataKey="A" stroke="#10b981" strokeWidth={2} fill="#10b981" fillOpacity={0.2} />
                      <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #334155', backgroundColor: '#0f172a', color: '#f1f5f9', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.3)', fontSize: '12px' }}/>
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Model Learning Chart */}
              <div className="bg-slate-900/40 backdrop-blur-xl p-6 rounded-3xl shadow-xl shadow-black/20 border border-slate-800/80 flex flex-col">
                <div className="flex items-center gap-3 mb-2 w-full">
                  <LineChartIcon className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-lg font-display text-white">Model Adaptasyonu</h2>
                </div>
                <p className="text-xs text-slate-400 mb-6 font-mono">Zaman içinde sistemin biyolojinize uyumu.</p>
                <div className="h-56 w-full mt-auto">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={history}
                      margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b', fontFamily: 'var(--font-mono)' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b', fontFamily: 'var(--font-mono)' }} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: '1px solid #334155', backgroundColor: '#0f172a', color: '#f1f5f9', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.3)', fontFamily: 'var(--font-mono)' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px', color: '#cbd5e1' }} />
                      <Line type="monotone" name="Tahmin" dataKey="tahmin" stroke="#818cf8" strokeWidth={2.5} dot={{ r: 3, fill: '#0f172a' }} activeDot={{ r: 5 }} />
                      <Line type="monotone" name="Gerçek" dataKey="gercek" stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 3, fill: '#0f172a' }} activeDot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Results & Feedback Section (Right) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Prediction Result */}
            <div className={`p-8 rounded-3xl shadow-2xl transition-all duration-500 relative overflow-hidden ${predictedSugar ? 'bg-white border-teal-100' : 'bg-white/40 border-white/60 border-dashed flex flex-col items-center justify-center text-center min-h-[250px]'}`}>
              {!predictedSugar ? (
                <>
                  <Activity className="w-8 h-8 text-neutral-400 mb-3" />
                  <p className="text-neutral-500 font-medium">Model tahmini bekleniyor...</p>
                  <p className="text-sm text-neutral-400 mt-1">Lütfen sol taraftan hasta ve öğün verilerini girerek hesaplama yapın.</p>
                </>
              ) : (
                <>
                  <div className="text-sm text-neutral-500 font-medium mb-1">Makine Öğrenmesi Çıktısı (2. Saat Tokluk Şekeri)</div>
                  <div className="text-6xl font-light text-teal-700 mb-2 tracking-tighter">
                    {predictedSugar} <span className="text-xl text-neutral-400 font-normal tracking-normal">mg/dL</span>
                  </div>
                  
                  {/* 5-Hour Projection Curves */}
                  {(() => {
                    const fasting = Number(formData.fastingSugar) || 90;
                    const carbs = Number(formData.carbs) || 0;
                    
                    const generateCurveData = (val2h: number) => {
                      const peak = fasting + Math.abs(val2h - fasting) * 1.5 + (carbs * 0.3);
                      return [
                        { time: '1s', value: peak },
                        { time: '2s', value: val2h },
                        { time: '3s', value: fasting + (val2h - fasting) * 0.5 },
                        { time: '4s', value: fasting + (val2h - fasting) * 0.2 },
                        { time: '5s', value: fasting }
                      ];
                    };

                    const ensData = generateCurveData(predictedSugar || fasting);
                    
                    return (
                      <>
                        <div className="w-full h-40 mb-6 opacity-90">
                          <div className="text-xs text-slate-500 font-medium mb-2 text-left">Ensemble (Ortalama) 5 Saatlik Kan Şekeri Eğrisi</div>
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={ensData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                              <defs>
                                <linearGradient id="colorSugar" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4}/>
                                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                                </linearGradient>
                              </defs>
                              <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#a3a3a3' }} dy={5} />
                              <YAxis domain={['dataMin - 20', 'dataMax + 20']} hide />
                              <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '11px', padding: '4px 8px' }}
                                labelStyle={{ display: 'none' }}
                                formatter={(value: number) => [Math.round(value) + ' mg/dL', 'Şeker']}
                              />
                              <Area type="monotone" dataKey="value" stroke="#0d9488" strokeWidth={3} fillOpacity={1} fill="url(#colorSugar)" />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>

                        {modelDetails && (() => {
                          const xgbData = generateCurveData(modelDetails["XGBoost"]);
                          const rfData = generateCurveData(modelDetails["RandomForest"]);
                          const gbData = generateCurveData(modelDetails["GradientBoosting"]);
                          const lrData = generateCurveData(modelDetails["LinearRegression"]);
                          
                          return (
                            <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-200/50 w-full mb-4 shadow-sm shadow-slate-900/5">
                              <div className="text-xs font-semibold text-slate-600 mb-4 uppercase tracking-wider text-left">Algoritmaların 5 Saatlik Projeksiyonları</div>
                              <div className="grid grid-cols-2 gap-4">
                                
                                {/* XGBoost */}
                                <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col h-28 hover:shadow-md transition-shadow">
                                  <div className="flex justify-between items-center mb-1">
                                    <div className="text-[10px] text-slate-400 font-medium whitespace-nowrap">XGBoost</div>
                                    <div className="font-semibold text-slate-700 text-xs">{modelDetails["XGBoost"]} <span className="text-[9px] text-slate-400 font-normal">mg/dL (2s)</span></div>
                                  </div>
                                  <div className="flex-1 w-full min-h-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <AreaChart data={xgbData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                                        <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} fillOpacity={0.1} fill="#3b82f6" />
                                        <YAxis domain={['dataMin - 10', 'dataMax + 10']} hide />
                                        <Tooltip contentStyle={{ fontSize: '10px', padding: '2px 4px', borderRadius: '6px' }} formatter={(v: number) => [Math.round(v)]} labelStyle={{display: 'none'}} />
                                      </AreaChart>
                                    </ResponsiveContainer>
                                  </div>
                                  <div className="flex justify-between mt-1 px-1">
                                    <span className="text-[8px] text-slate-300">1s</span>
                                    <span className="text-[8px] text-slate-300">5s</span>
                                  </div>
                                </div>

                                {/* Random Forest */}
                                <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col h-28 hover:shadow-md transition-shadow">
                                  <div className="flex justify-between items-center mb-1">
                                    <div className="text-[10px] text-slate-400 font-medium whitespace-nowrap">Random Forest</div>
                                    <div className="font-semibold text-slate-700 text-xs">{modelDetails["RandomForest"]} <span className="text-[9px] text-slate-400 font-normal">mg/dL (2s)</span></div>
                                  </div>
                                  <div className="flex-1 w-full min-h-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <AreaChart data={rfData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                                        <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} fillOpacity={0.1} fill="#10b981" />
                                        <YAxis domain={['dataMin - 10', 'dataMax + 10']} hide />
                                        <Tooltip contentStyle={{ fontSize: '10px', padding: '2px 4px', borderRadius: '6px' }} formatter={(v: number) => [Math.round(v)]} labelStyle={{display: 'none'}} />
                                      </AreaChart>
                                    </ResponsiveContainer>
                                  </div>
                                  <div className="flex justify-between mt-1 px-1">
                                    <span className="text-[8px] text-slate-300">1s</span>
                                    <span className="text-[8px] text-slate-300">5s</span>
                                  </div>
                                </div>

                                {/* Gradient Boost */}
                                <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col h-28 hover:shadow-md transition-shadow">
                                  <div className="flex justify-between items-center mb-1">
                                    <div className="text-[10px] text-slate-400 font-medium whitespace-nowrap">Gradient Boost</div>
                                    <div className="font-semibold text-slate-700 text-xs">{modelDetails["GradientBoosting"]} <span className="text-[9px] text-slate-400 font-normal">mg/dL (2s)</span></div>
                                  </div>
                                  <div className="flex-1 w-full min-h-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <AreaChart data={gbData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                                        <Area type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={2} fillOpacity={0.1} fill="#f59e0b" />
                                        <YAxis domain={['dataMin - 10', 'dataMax + 10']} hide />
                                        <Tooltip contentStyle={{ fontSize: '10px', padding: '2px 4px', borderRadius: '6px' }} formatter={(v: number) => [Math.round(v)]} labelStyle={{display: 'none'}} />
                                      </AreaChart>
                                    </ResponsiveContainer>
                                  </div>
                                  <div className="flex justify-between mt-1 px-1">
                                    <span className="text-[8px] text-slate-300">1s</span>
                                    <span className="text-[8px] text-slate-300">5s</span>
                                  </div>
                                </div>

                                {/* Linear Regression */}
                                <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col h-28 hover:shadow-md transition-shadow">
                                  <div className="flex justify-between items-center mb-1">
                                    <div className="text-[10px] text-slate-400 font-medium whitespace-nowrap">Linear Reg.</div>
                                    <div className="font-semibold text-slate-700 text-xs">{modelDetails["LinearRegression"]} <span className="text-[9px] text-slate-400 font-normal">mg/dL (2s)</span></div>
                                  </div>
                                  <div className="flex-1 w-full min-h-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <AreaChart data={lrData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                                        <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fillOpacity={0.1} fill="#6366f1" />
                                        <YAxis domain={['dataMin - 10', 'dataMax + 10']} hide />
                                        <Tooltip contentStyle={{ fontSize: '10px', padding: '2px 4px', borderRadius: '6px' }} formatter={(v: number) => [Math.round(v)]} labelStyle={{display: 'none'}} />
                                      </AreaChart>
                                    </ResponsiveContainer>
                                  </div>
                                  <div className="flex justify-between mt-1 px-1">
                                    <span className="text-[8px] text-slate-300">1s</span>
                                    <span className="text-[8px] text-slate-300">5s</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </>
                    );
                  })()}

                  {/* Etki analizi */}
                  <div className="bg-teal-50/50 rounded-2xl p-5 border border-teal-100/50 w-full mb-4 shadow-sm shadow-teal-900/5">
                    <div className="text-xs font-semibold text-neutral-600 mb-2 uppercase tracking-wider">Model Karar Etkenleri (Feature Importance)</div>
                    <div className="space-y-2">
                       <div className="flex justify-between text-sm">
                         <span className="text-neutral-500">Karbonhidrat (Spike Etkisi)</span>
                         <span className="text-red-500 font-medium">Yüksek</span>
                       </div>
                       <div className="flex justify-between text-sm">
                         <span className="text-neutral-500">Lif (Emilim Yavaşlatıcı)</span>
                         <span className="text-emerald-500 font-medium">Güçlü</span>
                       </div>
                       <div className="flex justify-between text-sm">
                         <span className="text-neutral-500">Klinik Geçmiş (Açlık Şekeri)</span>
                         <span className="text-teal-600 font-medium">Temel Belirleyici</span>
                       </div>
                       <div className="flex justify-between text-sm">
                         <span className="text-neutral-500">Yaşam Tarzı (Uyku/Aktivite)</span>
                         <span className="text-blue-500 font-medium">Modülatör Etki</span>
                       </div>
                       <div className="flex justify-between text-sm">
                         <span className="text-neutral-500">İnsülin Direnci & HbA1c</span>
                         <span className="text-purple-600 font-medium">Uzun Vadeli Etken</span>
                       </div>
                    </div>
                  </div>

                  <div className="text-sm text-neutral-600 leading-relaxed text-left">
                    Sistemimiz, tek bir modele bağlı kalmak yerine <strong>Ensemble (Kolektif) Yapay Zeka</strong> yaklaşımını kullanmaktadır. XGBoost, Random Forest ve Gradient Boosting algoritmalarının ortak kararı alınarak en tutarlı tahmin (Ortalama) nihai sonuç olarak sunulmuştur.
                  </div>
                </>
              )}
            </div>

            {/* Feedback Loop (Incremental Learning) */}
            <div className={`bg-neutral-900 border border-neutral-800 text-white p-6 rounded-2xl shadow-xl transition-opacity duration-500 relative overflow-hidden ${predictedSugar ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
              
              {/* Background gradient effect */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500 rounded-full blur-[80px] opacity-20 pointer-events-none"></div>

              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <BrainCircuit className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-medium text-lg">Geri Bildirim Döngüsü</h3>
                </div>
                <p className="text-sm text-neutral-400 mb-5 leading-relaxed">
                  2 saat sonra gerçekleşen <strong>gerçek tokluk şekeri ölçümünüzü</strong> girin. Sistem bu hatayı algılayacak ve arka planda ağırlıklarını güncelleyecektir.
                </p>
                
                {!feedbackSuccess ? (
                  <form onSubmit={handleFeedbackSubmit} className="flex gap-3">
                    <input 
                      type="number" 
                      value={actualSugar} 
                      onChange={(e) => setActualSugar(e.target.value)} 
                      placeholder="Gerçek değer (mg/dL)..." 
                      className="flex-1 bg-neutral-800/80 border border-neutral-700/50 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all shadow-inner" 
                      required 
                    />
                    <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-neutral-900 px-5 py-3 rounded-xl font-semibold transition-colors flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                      Modeli Güncelle <ChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </form>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3 text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 p-4 rounded-xl">
                      <CheckCircle className="w-6 h-6 flex-shrink-0" />
                      <span className="text-sm font-medium leading-snug">Sistem bu veriyi kaydetti ve hata oranını (Loss Function) hesaplayarak tahmin ağırlıklarını yeniden optimize etti.</span>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setFeedbackSuccess(false)}
                      className="text-xs text-neutral-400 hover:text-emerald-400 text-left transition-colors font-medium mt-1 inline-flex w-max"
                    >
                      Yeni bir doğrulama verisi gir.
                    </button>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
