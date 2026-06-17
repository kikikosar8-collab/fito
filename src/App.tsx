/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Shirt, 
  Ruler, 
  Camera, 
  Sparkles, 
  Plus, 
  HelpCircle, 
  TrendingUp, 
  Sliders, 
  Layers, 
  RefreshCw, 
  User, 
  Check, 
  ExternalLink,
  ChevronLeft,
  BookOpen,
  Info,
  Trash2,
  Lock,
  LogOut,
  Key,
  Send,
  Maximize2,
  Eye,
  ShieldAlert,
  Users,
  Activity,
  Instagram
} from 'lucide-react';
import { DEFAULT_CLOTHES, PRESET_MODELS } from './data/clothes';
import { ClothingItem, UserMeasurements, FitAnalysis, TryOnResult } from './types';
import { FitAnalysisView } from './components/FitAnalysisView';
import { AddGarmentModal } from './components/AddGarmentModal';
import { BiometricSilhouette } from './components/BiometricSilhouette';
import { AnimatedCounter } from './components/AnimatedCounter';


export default function App() {
  // --- Owner/Admin State ---
  const [isOwner, setIsOwner] = useState<boolean>(() => {
    return localStorage.getItem('fito_is_owner') === 'true';
  });
  const [isOwnerModalOpen, setIsOwnerModalOpen] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState<string | null>(null);

  // --- Garment Preview Dialog State ---
  const [previewGarment, setPreviewGarment] = useState<ClothingItem | null>(null);

  // --- Visitor & Try-on Stats (Designer dashboard) ---
  const [stats, setStats] = useState({ totalVisitors: 384, totalTryOnRequests: 119 });

  // Record visitor count on mount (secure, accurate uniquely tracked visitor sessions)
  useEffect(() => {
    const hasVisited = sessionStorage.getItem('fito_session_visited');
    const isNew = !hasVisited;
    if (isNew) {
      sessionStorage.setItem('fito_session_visited', 'true');
    }

    fetch('/api/stats/visit', { 
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isNew })
    })
      .then(res => res.json())
      .then(data => {
        if (data && data.totalVisitors !== undefined) {
          setStats({
            totalVisitors: data.totalVisitors,
            totalTryOnRequests: data.totalTryOnRequests
          });
        }
      })
      .catch(err => console.warn('Visitor reporting failed:', err));
  }, []);

  // --- Data States ---
  const [clothes, setClothes] = useState<ClothingItem[]>(() => {
    const saved = localStorage.getItem('fito_clothes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return DEFAULT_CLOTHES;
  });
  const [selectedItem, setSelectedItem] = useState<ClothingItem | null>(() => {
    const saved = localStorage.getItem('fito_clothes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0];
      } catch (e) {}
    }
    return DEFAULT_CLOTHES[0] || null;
  });
  const [isAddGarmentOpen, setIsAddGarmentOpen] = useState(false);

  const handleOwnerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === 'fito' || passcode.trim() === 'fito2026' || passcode.toLowerCase() === 'fito') {
      setIsOwner(true);
      localStorage.setItem('fito_is_owner', 'true');
      setIsOwnerModalOpen(false);
      setPasscode('');
      setPasscodeError(null);
    } else {
      setPasscodeError('رمز عبور طراح نادرست است. لطفاً رمز عبور صحیح پورتال را وارد نمایید.');
    }
  };

  const handleOwnerLogout = () => {
    setIsOwner(false);
    localStorage.removeItem('fito_is_owner');
  };

  // Auto-persist clothes
  useEffect(() => {
    localStorage.setItem('fito_clothes', JSON.stringify(clothes));
  }, [clothes]);

  // --- User Profile & Measurement States ---
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [measurements, setMeasurements] = useState<UserMeasurements>({
    shoulder: 45,
    chest: 100,
    waist: 84,
    hip: 98,
    height: 176,
    gender: 'male'
  });

  // Chosen target size for the try-on simulation
  const [selectedSize, setSelectedSize] = useState<'S' | 'M' | 'L' | 'XL' | 'XXL'>('M');

  // Chosen fit preference (Tight, Regular, Loose)
  const [fitPreference, setFitPreference] = useState<'snug' | 'regular' | 'oversized'>('regular');

  // --- AI Results & Loading States ---
  const [analysisResult, setAnalysisResult] = useState<FitAnalysis | null>(null);
  const [history, setHistory] = useState<TryOnResult[]>([]);
  
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Update stats dynamically for logged-in designers
  useEffect(() => {
    if (isOwner) {
      fetch('/api/stats/owner')
        .then(res => res.json())
        .then(data => {
          if (data && data.totalVisitors !== undefined) {
            setStats({
              totalVisitors: data.totalVisitors,
              totalTryOnRequests: data.totalTryOnRequests
            });
          }
        })
        .catch(err => console.warn('Stats fetch failed:', err));
    }
  }, [isOwner, loadingAnalysis]);

  // Sync measurements when gender changes
  const handleGenderChange = (selectedGender: 'male' | 'female') => {
    setGender(selectedGender);
    setMeasurements((prev) => ({
      ...prev,
      gender: selectedGender,
      // Apply typical defaults for selected gender to make UI responsive
      shoulder: selectedGender === 'male' ? 45 : 39,
      chest: selectedGender === 'male' ? 101 : 92,
      waist: selectedGender === 'male' ? 86 : 73,
      hip: selectedGender === 'male' ? 100 : 97,
      height: selectedGender === 'male' ? 176 : 166,
    }));
  };

  // Helper to handle size-chart recommendations based on measurements instantly
  useEffect(() => {
    if (!selectedItem) return;
    // Find the closest matching size based on shoulder & chest
    let bestSize: 'S' | 'M' | 'L' | 'XL' | 'XXL' = 'M';
    let minDiff = 9999;

    selectedItem.sizeChart.forEach((chart) => {
      // Calculate a simple distance diff metric
      const sDiff = Math.abs(chart.shoulder - measurements.shoulder);
      const cDiff = Math.abs(chart.chest - measurements.chest);
      const totalDiff = sDiff * 1.5 + cDiff; // shoulders are critical for upperwear fit

      if (totalDiff < minDiff) {
        minDiff = totalDiff;
        bestSize = chart.size;
      }
    });

    setSelectedSize(bestSize);
  }, [measurements, selectedItem]);

  // --- API CALL: Try-On Stats Counter ---
  const incrementTryOnCounter = () => {
    fetch('/api/stats/tryon', { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        if (data && data.totalTryOnRequests !== undefined) {
          setStats(prev => ({
            ...prev,
            totalTryOnRequests: data.totalTryOnRequests
          }));
        }
      })
      .catch(err => console.warn('Try-on tracking failed:', err));
  };

  // --- API CALL: Try-On Fit Analysis ---
  const runFitAnalysis = async (skipStatsTracking = false) => {
    if (!selectedItem) {
      setErrorMessage('لطفاً ابتدا لباس خود را از گالری آپلود یا ثبت نمایید.');
      return;
    }
    setLoadingAnalysis(true);
    setErrorMessage(null);
    if (!skipStatsTracking) {
      incrementTryOnCounter();
    }
    try {
      const response = await fetch('/api/tryon/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          garment: selectedItem,
          measurements,
          selectedSize,
          fitPreference
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'خطایی در اتصال به موتور تحلیل رخ داد.');
      }

      const result = await response.json();
      setAnalysisResult(result);

      // Add to history
      const newHistoryItem: TryOnResult = {
        garmentId: selectedItem.id,
        selectedSize,
        measurements: { ...measurements },
        analysis: result,
        simulatedImageUrl: undefined
      };
      setHistory(prev => [newHistoryItem, ...prev.slice(0, 9)]);
    } catch (err: any) {
      setErrorMessage(err.message || 'مشکلی به وجود آمد. لطفاً اتصال سرور را بررسی کنید.');
    } finally {
      setLoadingAnalysis(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-luxury-100 font-sans flex flex-col antialiased selection:bg-gold-500/30 selection:text-gold-300" style={{ direction: 'rtl' }}>
      
      {/* 1. Header (Top Navigation) */}
      <header className="h-20 px-4 md:px-8 flex items-center justify-between border-b border-luxury-800/80 bg-[#0c0c0e]/95 backdrop-blur-md sticky top-0 z-30 shrink-0">
        <div className="flex items-center gap-4">
          {/* FITO Elegant Brand Identity Label */}
          <div className="flex flex-col items-start leading-none pl-4 border-l border-luxury-800/80">
            <div className="flex items-center gap-2">
              <div className="h-10 flex items-center">
                <img 
                  src="/assets/image_1.png" 
                  alt="FITO LOGO" 
                  className="h-10 w-auto object-contain brightness-110 drop-shadow-[0_0_8px_rgba(212,175,55,0.2)]" 
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    // Fail gracefully back to text logo if image is not loaded
                    e.currentTarget.style.display = 'none';
                    const fallbackText = document.getElementById('fito-brand-text-logo');
                    if (fallbackText) fallbackText.style.display = 'block';
                  }}
                />
                <span 
                  id="fito-brand-text-logo"
                  className="text-3xl font-black tracking-[0.16em] text-transparent bg-clip-text bg-gradient-to-r from-gold-500 via-gold-200 to-gold-400 font-serif uppercase"
                  style={{ display: 'none' }}
                >
                  FITO
                </span>
              </div>
            </div>
            <span className="text-[8px] uppercase tracking-[0.25em] text-gold-500/80 font-black mt-1">
              luxury fitting
            </span>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1 mt-2.5">
              <a 
                href="https://t.me/poushakfito" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-1 text-[8.5px] md:text-[9.5px] text-sky-400 hover:text-white bg-sky-500/10 hover:bg-sky-500/25 border border-sky-500/20 hover:border-sky-500/40 px-2 py-0.5 rounded-full transition-all font-bold cursor-pointer"
              >
                <Send className="w-2.5 h-2.5 rotate-[15deg]" />
                <span>telegram: @poushakfito</span>
              </a>
              <a 
                href="https://instagram.com/poushakfito" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-1 text-[8.5px] md:text-[9.5px] text-pink-400 hover:text-white bg-pink-500/10 hover:bg-pink-500/25 border border-pink-500/20 hover:border-pink-500/45 px-2 py-0.5 rounded-full transition-all font-bold cursor-pointer"
              >
                <Instagram className="w-2.5 h-2.5" />
                <span>instagram: @poushakfito</span>
              </a>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl overflow-hidden border border-gold-500/30 flex items-center justify-center bg-luxury-950/80 shadow-md shadow-gold-500/5 hidden sm:flex shrink-0">
              <img 
                src="/assets/image_0.png" 
                alt="FITO Golden Seal Seal of Royalty" 
                className="w-full h-full object-cover transition-transform hover:scale-110 duration-500" 
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const fallbackIcon = document.getElementById('fito-brand-seal-fallback');
                  if (fallbackIcon) fallbackIcon.style.display = 'flex';
                }}
              />
              <div 
                id="fito-brand-seal-fallback" 
                style={{ display: 'none' }}
                className="w-full h-full bg-gradient-to-tr from-gold-600 to-gold-400 flex items-center justify-center text-[#0c0c0c]"
              >
                <Shirt className="w-5 h-5 text-[#0c0c0c]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base md:text-lg font-black tracking-tight text-white leading-none">مزون پرو مجازی لوکس‌بین</span>
                <span className="text-[9px] bg-gold-400/10 text-gold-300 border border-gold-500/35 px-2 py-0.5 rounded-full font-bold">هوشمند (AI)</span>
              </div>
              <p className="text-[10px] text-luxury-400 mt-1 hidden md:block">سنجش دقیق سایزبندی بدنی، شبیه‌سازی هوشمند و برآورد تناسب علمی جزییات قامت</p>
            </div>
          </div>
        </div>

        {/* Dynamic actions based on Owner/Admin Mode */}
        <div className="flex items-center gap-3">
          {isOwner ? (
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-gold-500/10 text-gold-300 border border-gold-500/20 px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 select-none text-nowrap">
                <span className="w-1.5 h-1.5 bg-gold-400 rounded-full animate-pulse" />
                حالت طراح fito فعال
              </span>
              <button
                onClick={() => setIsAddGarmentOpen(true)}
                className="text-xs bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-slate-950 font-extrabold py-1.5 px-3 rounded-xl flex items-center gap-1 transition-all shadow-md shadow-gold-500/10 group active:scale-95 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-slate-950 transition-transform group-hover:rotate-90" />
                <span>افزودن لباس جدید</span>
              </button>
              <button
                onClick={handleOwnerLogout}
                className="p-1.5 text-luxury-350 hover:text-rose-400 bg-luxury-900 border border-luxury-800 hover:border-rose-500/20 rounded-xl transition-all cursor-pointer"
                title="خروج از پنل طراح"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsOwnerModalOpen(true)}
              className="text-xs text-gold-400 hover:text-gold-300 bg-luxury-950 hover:bg-gold-500/5 border border-gold-500/30 hover:border-gold-400/50 py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-gold-400" />
              <span>ورود طراح (fito)</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">

        {/* Designer Traffic & Auditing Panel (Only shown if isOwner is true) */}
        {isOwner && (
          <div className="p-5 bg-gradient-to-r from-gold-950/20 via-black to-gold-950/20 border border-gold-500/40 rounded-3xl shadow-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 text-right">
                <h3 className="text-sm font-black text-white flex items-center justify-end gap-2">
                  <span>پنل آمار ترافیک و نظارت بر تقاضای مزون FITO</span>
                  <Activity className="w-4 h-4 text-gold-400 animate-pulse" />
                </h3>
                <p className="text-[10.5px] text-luxury-400">این پنل پیگیری ترافیک مراجعین کاملاً خصوصی بوده و صرفاً به منظور ارزیابی کارایی پرو هوشمند برای طراح فعال است.</p>
              </div>

              <div className="flex gap-4 shrink-0 justify-end">
                {/* Metric 1 */}
                <div className="bg-[#101012] border border-luxury-800 p-3 rounded-2xl flex items-center gap-3 min-w-[140px] text-right">
                  <div className="w-10 h-10 rounded-xl bg-gold-400/5 border border-gold-500/20 flex items-center justify-center text-gold-400">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[9.5px] text-luxury-450 block mb-0.5">تعداد مراجعین سایت</span>
                    <span className="text-xs font-bold text-white font-mono">
                      <AnimatedCounter value={stats.totalVisitors} suffix="نفر" />
                    </span>
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="bg-[#101012] border border-luxury-800 p-3 rounded-2xl flex items-center gap-3 min-w-[150px] text-right">
                  <div className="w-10 h-10 rounded-xl bg-gold-400/5 border border-gold-500/20 flex items-center justify-center text-gold-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[9.5px] text-luxury-450 block mb-0.5">درخواست‌های پرو</span>
                    <span className="text-xs font-bold text-white font-mono">
                      <AnimatedCounter value={stats.totalTryOnRequests} suffix="بار" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. Detailed Professional General Guide for New Users */}
        <div className="p-5 md:p-6 bg-gradient-to-br from-luxury-900 via-luxury-950 to-luxury-900 border border-gold-500/20 rounded-3xl shadow-xl relative overflow-hidden animate-fade-in">
          <div className="absolute top-0 right-0 w-32 h-32 bg-radial-gradient from-gold-500/5 to-transparent rounded-full opacity-60 pointer-events-none" />
          <div className="flex flex-col md:flex-row items-start gap-4">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-gold-500/30 flex items-center justify-center bg-luxury-950/80 shadow-md shadow-gold-500/5 shrink-0">
              <img 
                src="/assets/image_0.png" 
                alt="FITO Golden Seal" 
                className="w-full h-full object-cover animate-pulse hover:scale-110 transition-transform duration-500" 
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div className="space-y-2 flex-1 text-right">
              <h2 className="text-sm md:text-base font-black text-white flex items-center gap-2 justify-end">
                <span>راهنمای پلتفرم پرو مجازی fito (تطبیق بیومتریک و مقایسه قواره‌ها)</span>
                {isOwner && <span className="text-[10px] bg-gold-400 text-slate-950 font-bold px-2 py-0.5 rounded-full mr-2">دسترسی طراح فعال است</span>}
              </h2>
              
              <p className="text-xs md:text-[12.5px] text-luxury-200 leading-relaxed text-justify">
                سامانه هوشمند مچینگ قامت برند لوکس <b className="text-gold-400">fito</b> یک شبیه‌ساز مهندسی البسه متکی بر اندازه‌های دقیق بیومتریک است. در این نسخه می‌توانید به صورت آنی الگوها و اندازه‌های تیشرت را بر کالبد خود پردازش کرده و مناسب‌ترین سایز را انتخاب نمایید:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-[11px] text-luxury-350">
                <div className="bg-luxury-950/50 p-3 rounded-xl border border-luxury-800/40 text-right">
                  <span className="font-bold text-gold-400 block mb-1.5 flex items-center justify-end gap-1.5">
                    <span>شبیه‌ساز آناتومیک ۳‌بعدی فیزیک البسه</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                  </span>
                  پردازش و نگاشت الگوهای تخت منسوجات بر ابعاد سه‌بعدی کالبد به صورت آنی، با بازآفرینی پویای رفتار ریزش و کشسانی فیزیکی الیاف گوناگون در راستای تجسم فوق‌العاده واقعی پیش از خرید.
                </div>
                <div className="bg-luxury-950/50 p-3 rounded-xl border border-luxury-800/40 text-right">
                  <span className="font-bold text-gold-400 block mb-1.5 flex items-center justify-end gap-1.5">
                    <span>سیستم کالیبراسیون و انطباق بیومتریک قامت</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                  </span>
                  کالیبره‌سازی و بازنشانی دقیق ابعاد شانه، کمر و قد براساس تصویر واقعی مشتری یا مدل‌های مجازی هم‌قامت جهت تضمین فیت بودن و به حداقل رساندن خطای سفارش.
                </div>
                <div className="bg-luxury-950/50 p-3 rounded-xl border border-luxury-800/40 text-right">
                  <span className="font-bold text-gold-400 block mb-1.5 flex items-center justify-end gap-1.5">
                    <span>موتور سنجش فیت‌ریت (FitRate™) و تحلیل استایل</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                  </span>
                  محاسبه هوشمند درصد انطباق قواره لباس بر مبنای ارگونومی بدن و الگوی دوخت مزون، با پیشنهاد هوشمندانه سایز ایده‌آل متناسب با سلیقه پوشش طراح (جذب، نرمال یا آزاد).
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Warning Toast if error happens */}
        {errorMessage && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-sm flex items-center justify-between animate-fade-in">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>{errorMessage}</span>
            </div>
            <button 
              onClick={() => setErrorMessage(null)}
              className="text-white hover:text-rose-200 text-xs font-bold bg-white/5 py-1 px-3 rounded-lg"
            >
              متوجه شدم
            </button>
          </div>
        )}

        {/* BENTO GRID LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Bento Panel 1: Clothing selection & specs (6 columns, rows 1-3) */}
          <section className="lg:col-span-6 flex flex-col bg-luxury-900 border border-luxury-800/80 rounded-3xl p-5 shadow-xl relative overflow-hidden group hover:border-gold-500/20 hover:shadow-2xl hover:shadow-gold-550/[0.015] transition-all duration-300">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-l from-gold-400/40 to-transparent" />
            
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-luxury-300 text-xs font-black uppercase tracking-wider flex items-center gap-2 text-gold-400">
                <Shirt className="w-4.5 h-4.5" />
                انتخاب لباس برای پرو
              </h3>
              <span className="text-[10px] text-luxury-400 font-mono">تعداد: {clothes.length} آیتم</span>
            </div>

            {/* Garment Showcase Carousel Slider or grid */}
            {selectedItem ? (
              <div className="space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <div 
                    onClick={() => setPreviewGarment(selectedItem)}
                    className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-luxury-800/80 bg-luxury-950 group/img flex items-center justify-center cursor-pointer hover:border-gold-550 transition-all font-sans"
                    title="کلیک برای مشاهده جزئیات کامل و لوکس لباس"
                  >
                    <img 
                      src={selectedItem.image} 
                      alt={selectedItem.name} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-luxury-950/80 via-luxury-950/10 to-transparent" />
                    
                    {/* Floating Zoom Action Icon */}
                    <div className="absolute top-3 left-3 bg-luxury-950/90 hover:bg-luxury-900 border border-luxury-800 text-luxury-200 p-2 rounded-xl backdrop-blur-sm transition-all flex items-center gap-1.5 text-[10px] font-bold shadow-lg shadow-black/80">
                      <Maximize2 className="w-3.5 h-3.5 text-gold-400" />
                      <span>نمای بزرگ و مشخصات</span>
                    </div>

                    <div className="absolute bottom-3 right-3 left-3 flex justify-between items-center">
                      <span className="text-xs font-bold bg-gold-400 text-slate-950 px-2.5 py-1 rounded-full">{selectedItem.price}</span>
                      <span className="text-[10px] bg-luxury-900/95 text-luxury-200 border border-luxury-800/80 px-2.5 py-1 rounded-full backdrop-blur-sm font-sans">
                        {selectedItem.gender === 'male' ? 'آقایان' : selectedItem.gender === 'female' ? 'بانوان' : 'مشترک'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <h4 className="font-bold text-sm text-white leading-snug">{selectedItem.name}</h4>
                      {selectedItem.color && (
                        <span className="text-[10px] bg-gold-400/10 text-gold-300 border border-gold-400/20 px-2 py-0.5 rounded-full font-bold">
                          رنگ: {selectedItem.color}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-luxury-350 text-justify leading-relaxed line-clamp-3">{selectedItem.description}</p>
                  </div>

                  {/* Specs Box */}
                  <div className="mt-3.5 bg-luxury-950/60 p-3 rounded-xl border border-luxury-805/80 text-[11px] text-luxury-200 font-medium leading-relaxed">
                    <p>{selectedItem.specs}</p>
                  </div>
                </div>

                {/* Clothes selection list */}
                {clothes.length > 0 && (
                  <div className="mt-5 border-t border-luxury-800 pt-5">
                    <span className="text-[10px] uppercase font-bold text-luxury-400 mb-2.5 block">کاتالوگ لباس‌ها:</span>
                    <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                      {clothes.map((item) => {
                        const isSelected = item.id === selectedItem?.id;
                        return (
                          <div key={item.id} className="relative flex items-center gap-1 group/item">
                            <div className="flex-1 min-w-0 flex items-center gap-2">
                              {/* Left Thumbnail with zoom behavior */}
                              <div 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPreviewGarment(item);
                                }}
                                className="relative w-8 h-8 rounded-lg overflow-hidden bg-luxury-800 shrink-0 border border-luxury-700/60 cursor-zoom-in group/thumb"
                                title="مشاهده نمای بزرگ و مشخصات فني لباس"
                              >
                                <img 
                                  src={item.image} 
                                  alt="" 
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover/thumb:scale-115" 
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center">
                                  <Eye className="w-3.5 h-3.5 text-gold-400" />
                                </div>
                              </div>

                              <button
                                onClick={() => {
                                  setSelectedItem(item);
                                  // Clear AI result for previous clothes so user can click tryon again
                                  setAnalysisResult(null);
                                }}
                                className={`p-2 rounded-xl text-right border transition-all text-xs flex gap-2 items-center cursor-pointer flex-1 min-w-0 ${
                                  isSelected
                                    ? 'border-gold-500 bg-gold-500/5 text-gold-300 font-bold shadow-md shadow-gold-500/5'
                                    : 'border-luxury-800 bg-luxury-950/40 hover:border-luxury-710 text-luxury-300'
                                }`}
                              >
                                <span className="truncate flex-1 text-right">{item.name}</span>
                              </button>
                            </div>
                            {isOwner && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const filtered = clothes.filter(c => c.id !== item.id);
                                  setClothes(filtered);
                                  if (selectedItem?.id === item.id) {
                                    setSelectedItem(filtered[0] || null);
                                  }
                                }}
                                className="p-2 text-rose-450 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg border border-transparent hover:border-rose-500/15 transition-all cursor-pointer shrink-0"
                                title="حذف لباس"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center border-2 border-dashed border-luxury-800 rounded-3xl bg-luxury-950/30">
                <Shirt className="w-12 h-12 stroke-1 text-gold-500/70 mb-3 animate-pulse" />
                <h4 className="text-xs font-bold text-white mb-1.5">کاتالوگ لباس‌های برند fito خالی است</h4>
                <p className="text-[10.5px] text-luxury-400 leading-relaxed max-w-xs mb-4">
                  در حال حاضر هیچ طرحی بارگذاری نشده است. {isOwner ? 'طراح گرامی، شاهکار جدید خود را مستقیماً از گالری خود بیفزایید.' : 'مدیر برند در حال کالیبره کردن مدل‌های زمستانه است. ورود طراح را بالا سمت چپ بزنید.'}
                </p>
                {isOwner && (
                  <button
                    onClick={() => setIsAddGarmentOpen(true)}
                    className="px-5 py-2.5 bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-gold-500/10 cursor-pointer"
                  >
                    افزودن لباس جدید 👗
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Bento Panel 3: Physical body measurements (6 columns) */}
          <section className="lg:col-span-6 flex flex-col bg-luxury-900 border border-luxury-800/80 rounded-3xl p-5 shadow-xl relative overflow-hidden justify-between hover:border-gold-500/20 hover:shadow-2xl hover:shadow-gold-550/[0.015] transition-all duration-300">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-l from-gold-400/40 to-transparent" />
            
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-luxury-300 text-xs font-black uppercase tracking-wider flex items-center gap-2 text-gold-400">
                  <Ruler className="w-4.5 h-4.5" />
                  مشخصات فیزیکی و بیومتریک شما
                </h3>
                <span className="text-[10px] text-luxury-400">واحد سنجش: سانتیمتر</span>
              </div>

              {/* Gender toggle */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => handleGenderChange('male')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    gender === 'male'
                      ? 'border-gold-500 bg-gold-400/10 text-gold-300 font-extrabold'
                      : 'border-luxury-800 bg-luxury-950 hover:border-luxury-710 text-luxury-400'
                  }`}
                >
                  آقایان (Male)
                </button>
                <button
                  type="button"
                  onClick={() => handleGenderChange('female')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    gender === 'female'
                      ? 'border-gold-500 bg-gold-400/10 text-gold-300 font-extrabold'
                      : 'border-luxury-800 bg-luxury-950 hover:border-luxury-710 text-luxury-400'
                  }`}
                >
                  بانوان (Female)
                </button>
              </div>

              {/* Step adjustments sliders */}
              <div className="space-y-3.5">
                {/* Shoulder */}
                <div className="space-y-1 bg-luxury-950/60 p-2.5 rounded-xl border border-luxury-800/40 flex flex-col">
                  <div className="flex justify-between text-[11px] font-semibold text-luxury-200">
                    <span>عرض شانه</span>
                    <span className="font-mono text-gold-400 font-bold">{measurements.shoulder} cm</span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="60"
                    value={measurements.shoulder}
                    onChange={(e) => setMeasurements(prev => ({ ...prev, shoulder: Number(e.target.value) }))}
                    className="w-full h-1 bg-luxury-800 rounded appearance-none cursor-pointer accent-gold-450"
                  />
                </div>

                {/* Chest */}
                <div className="space-y-1 bg-luxury-950/60 p-2.5 rounded-xl border border-luxury-800/40 flex flex-col">
                  <div className="flex justify-between text-[11px] font-semibold text-luxury-200">
                    <span>دور سینه</span>
                    <span className="font-mono text-gold-400 font-bold">{measurements.chest} cm</span>
                  </div>
                  <input
                    type="range"
                    min="70"
                    max="140"
                    value={measurements.chest}
                    onChange={(e) => setMeasurements(prev => ({ ...prev, chest: Number(e.target.value) }))}
                    className="w-full h-1 bg-luxury-800 rounded appearance-none cursor-pointer accent-gold-455"
                  />
                </div>

                {/* Waist */}
                <div className="space-y-1 bg-luxury-950/60 p-2.5 rounded-xl border border-luxury-800/40 flex flex-col">
                  <div className="flex justify-between text-[11px] font-semibold text-luxury-200">
                    <span>دور کمر</span>
                    <span className="font-mono text-gold-400 font-bold">{measurements.waist} cm</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="130"
                    value={measurements.waist}
                    onChange={(e) => setMeasurements(prev => ({ ...prev, waist: Number(e.target.value) }))}
                    className="w-full h-1 bg-luxury-800 rounded appearance-none cursor-pointer accent-gold-455"
                  />
                </div>

                {/* Hip */}
                <div className="space-y-1 bg-luxury-950/60 p-2.5 rounded-xl border border-luxury-800/40 flex flex-col">
                  <div className="flex justify-between text-[11px] font-semibold text-luxury-200">
                    <span>دور باسن</span>
                    <span className="font-mono text-gold-400 font-bold">{measurements.hip} cm</span>
                  </div>
                  <input
                    type="range"
                    min="70"
                    max="140"
                    value={measurements.hip}
                    onChange={(e) => setMeasurements(prev => ({ ...prev, hip: Number(e.target.value) }))}
                    className="w-full h-1 bg-luxury-800 rounded appearance-none cursor-pointer accent-gold-455"
                  />
                </div>

                {/* Height */}
                <div className="space-y-1 bg-luxury-950/60 p-2.5 rounded-xl border border-luxury-800/40 flex flex-col">
                  <div className="flex justify-between text-[11px] font-semibold text-luxury-200">
                    <span>ارتفاع قد نهایی</span>
                    <span className="font-mono text-gold-400 font-bold">{measurements.height} cm</span>
                  </div>
                  <input
                    type="range"
                    min="140"
                    max="210"
                    value={measurements.height}
                    onChange={(e) => setMeasurements(prev => ({ ...prev, height: Number(e.target.value) }))}
                    className="w-full h-1 bg-luxury-800 rounded appearance-none cursor-pointer accent-gold-455"
                  />
                </div>
              </div>
            </div>

            {/* Target Size Select Panel */}
            <div className="mt-5 border-t border-luxury-800 pt-4">
              <span className="text-[10.5px] uppercase font-bold text-luxury-400 mb-2 block">سایز هدف برای آزمایش پرو:</span>
              <div className="grid grid-cols-5 gap-1.5">
                {(['S', 'M', 'L', 'XL', 'XXL'] as const).map((sz) => {
                  const isCur = sz === selectedSize;
                  return (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`py-2 text-xs font-black rounded-lg transition-all border cursor-pointer ${
                        isCur
                          ? 'bg-gradient-to-r from-gold-505 to-gold-400 text-slate-950 border-gold-300 font-bold shadow-md shadow-gold-500/10 scale-105'
                          : 'bg-luxury-950 text-luxury-300 border-luxury-800 hover:border-luxury-710'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-luxury-400 mt-2 text-justify">
                بر اساس ابعاد شانه و دور سینه، سیستم به طور هوشمند سایز مناسب‌تر را برای شما کاندید می‌کند. اما می‌توانید به دلخواه سایر سایزها را نیز آزمایش کنید.
              </p>
            </div>

            {/* Preferred Fit Style Panel */}
            <div className="mt-4 border-t border-luxury-800 pt-4">
              <span className="text-[10.5px] font-bold text-luxury-400 mb-2.5 block flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-gold-400" />
                سلیقه فیت بودن و ایستایی لباس تن‌خور:
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'snug', label: 'جذب / اندامی 🎯' },
                  { value: 'regular', label: 'فیت معمولی ✨' },
                  { value: 'oversized', label: 'گشاد / آزاد 👕' },
                ].map((item) => {
                  const isActive = fitPreference === item.value;
                  return (
                    <button
                      key={item.value}
                      onClick={() => setFitPreference(item.value as any)}
                      className={`py-2 px-1 text-[11px] font-bold rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-slate-950 border-gold-400 font-black shadow-md shadow-gold-500/5 scale-102'
                          : 'bg-luxury-950 text-luxury-300 border-luxury-800 hover:border-luxury-710'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-luxury-400 mt-2 text-justify">
                الگوریتم‌های شبیه‌ساز ما میزان گشاد بودن آستین‌ها، پهنای بدنه و دور فاق را متناسب با ایستایی و سلیقه {fitPreference === 'snug' ? 'پرو اندامی/جذب' : fitPreference === 'oversized' ? 'پرو لش/آزاد' : 'معمولی'} شما در تمام زوایای لباس تحلیل می‌کنند.
              </p>
            </div>
          </section>

          {/* Bento Row 2: Innovative and Creative Panels */}
          {/* Bento Panel 2_b: Live Biometric Mannequins (Expanded to 12 columns for beautiful premium display) */}
          <section className="lg:col-span-12">
            <BiometricSilhouette 
              measurements={measurements}
              gender={gender}
              selectedItem={selectedItem}
              selectedSize={selectedSize}
              fitPreference={fitPreference}
            />
          </section>

          {/* Bento Panel 4: AI Smart Size & Fit Analysis (Responsive bottom span) */}
          <section className="lg:col-span-12 bg-luxury-905 border border-luxury-800 p-6 rounded-3xl overflow-hidden shadow-2xl" id="tryon-ai-rendering-comparative-view">
            {/* Technical Analysis Report View */}
            <div className="w-full flex flex-col justify-between">
              <div>
                <h3 className="text-white text-sm font-black flex items-center gap-1.5 mb-2">
                  <TrendingUp className="w-4.5 h-4.5 text-gold-400" />
                  تحلیل مهندسی و بازخورد اختصاصی فیت‌نس مدل ژورنال fito
                </h3>
                <p className="text-xs text-luxury-350 leading-relaxed mb-4 text-justify">
                  سیستم استایلیست با کمک یادگیری ماشین و تطابق قواره‌های لباس با اندازه‌های بدنی، گزارش تناسب دوخت صادر می‌فرماید.
                </p>
              </div>

              {loadingAnalysis ? (
                <div className="flex-1 flex flex-col items-center justify-center py-12 space-y-3.5">
                  <RefreshCw className="w-10 h-10 text-gold-400 animate-spin" />
                  <p className="text-xs text-luxury-200 font-bold animate-pulse">در حال پردازش گزارش خیاطی لوکس‌بین...</p>
                  <p className="text-[9.5px] text-luxury-450">محاسبه درصدهای تطابق ارگونومی و قوارگی</p>
                </div>
              ) : analysisResult ? (
                <FitAnalysisView 
                  analysis={analysisResult} 
                  selectedSize={selectedSize} 
                  garment={selectedItem}
                  measurements={measurements}
                />
              ) : (
                <div className="flex-1 border border-dashed border-luxury-800 rounded-2.5xl flex flex-col items-center justify-center p-8 text-center bg-luxury-950/30">
                  <Sliders className="w-10 h-10 text-luxury-600 mb-3" />
                  <span className="text-xs font-black text-luxury-300 block mb-1">گزارش آنالیز صادر نشده است</span>
                  <p className="text-[10px] text-luxury-400 max-w-sm mb-4">
                    با زدن دکمه زیر، مشخصات قواره محصول با الگوهای فیزیکی اندام شما مطابقت داده شده و گزارش به همراه سایز ایده‌آل صادر می‌گردد.
                  </p>
                  <button
                    onClick={() => runFitAnalysis()}
                    className="px-5 py-2.5 bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-gold-500/10 cursor-pointer"
                  >
                    صدور تحلیل اندازه و ایستایی 📏
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Bento Panel 5: History Log of virtual tryons (Bottom Right/Left depending on screens) */}
          {history.length > 0 && (
            <section className="lg:col-span-12 bg-luxury-900 border border-luxury-805 rounded-3xl p-5 shadow-xl relative overflow-hidden">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                <h3 className="text-white text-xs font-black uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-gold-400" />
                  تاریخچه تست‌ها و آنالیزهای قامت جاری شما (ذخیره آفلاین)
                </h3>
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-350 hover:bg-rose-500/20 border border-rose-500/20 text-[10px] font-bold transition-all cursor-pointer"
                >
                  🗑️ امحای کل سوابق سشن
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {history.map((record, index) => {
                  const garment = clothes.find(c => c.id === record.garmentId);
                  if (!garment) return null;
                  return (
                    <div key={index} className="bg-luxury-950/80 p-4 rounded-xl border border-luxury-800 flex gap-3 items-center relative overflow-hidden group">
                      <img 
                        src={garment.image} 
                        alt="" 
                        className="w-12 h-16 rounded-lg object-cover bg-luxury-900 border border-luxury-800"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-white block truncate">{garment.name}</span>
                        <div className="flex gap-1.5 text-[9px] text-[#b3b3b3] mt-1">
                          <span>سایز آزمون: <strong className="text-gold-300 font-mono">{record.selectedSize}</strong></span>
                          <span>|</span>
                          <span>امتیاز فیت: <strong className="text-gold-400 font-mono">{record.analysis.overallScore}%</strong></span>
                        </div>
                        <div className="text-[10px] text-luxury-200 mt-1.5 font-bold truncate">
                          پیشنـهاد لوکس‌بین: <strong className="text-gold-300 font-extrabold font-mono">{record.analysis.recommendedSize}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

        </div>
      </main>

      {/* Styled Footer */}
      <footer className="py-8 px-4 border-t border-luxury-800 bg-[#060608] shrink-0 text-center text-luxury-400">
        <div className="max-w-7xl w-full mx-auto flex flex-col md:flex-row md:items-center md:justify-between text-xs gap-4">
          <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 text-center md:text-right">
            <span className="text-sm font-serif tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-gold-500 via-gold-200 to-gold-400 font-extrabold uppercase select-none">
              FITO
            </span>
            <span className="text-luxury-400 mt-1 md:mt-0 text-[11px]">
              سامانه لوکس پرو مجازی مجهز به دستیار هوشمند آنالیز تناسب جزییات قامت برند FITO ©
            </span>
          </div>
          
          <div className="flex flex-wrap justify-center items-center gap-3.5 text-[11px]">
            <a 
              href="https://t.me/poushakfito" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-1.5 text-sky-400 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 px-3 py-1 rounded-full transition-all tracking-tight font-black"
            >
              <Send className="w-3.5 h-3.5 rotate-[15deg]" />
              <span>کانال تلگرام: @poushakfito</span>
            </a>
            <a 
              href="https://instagram.com/poushakfito" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-1.5 text-pink-400 bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/20 px-3 py-1 rounded-full transition-all tracking-tight font-black"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>اینستاگرام: @poushakfito</span>
            </a>
            <span className="text-luxury-700">|</span>
            <a href="#" className="hover:text-gold-400 transition-colors">متریک خیاطی</a>
            <span className="text-luxury-700">•</span>
            <a href="#" className="hover:text-gold-400 transition-colors">پشتیبانی پلتفرم</a>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AddGarmentModal 
        isOpen={isAddGarmentOpen}
        onClose={() => setIsAddGarmentOpen(false)}
        onAdd={(newItem) => {
          setClothes(prev => [...prev, newItem]);
          setSelectedItem(newItem); // Select newly added clothing automatically
        }}
      />

      {/* Designer Login passcode modal */}
      {isOwnerModalOpen && (
        <div className="fixed inset-0 bg-[#000000]/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 antialiased">
          <div className="bg-[#0b0b0d] border border-gold-500/25 max-w-sm w-full rounded-2.5xl shadow-2xl p-6 relative overflow-hidden text-right">
            <div className="absolute top-0 right-0 w-24 h-24 bg-radial-gradient from-gold-500/5 to-transparent rounded-full opacity-60 pointer-events-none" />
            
            <div className="flex flex-col items-center justify-center text-center mb-5">
              <div className="w-12 h-12 rounded-full bg-gold-400/10 border border-gold-500/30 flex items-center justify-center mb-3">
                <Lock className="w-6 h-6 text-gold-400 animate-pulse" />
              </div>
              <h3 className="text-base font-black text-white">ورود طراح و مدیریت برند FITO</h3>
              <p className="text-[10px] text-luxury-400 mt-1 max-w-[280px]">
                این بخش مخصوص صاحب برند فیتو است. با رمز عبور ثبت پورتال وارد شوید تا دسترسی افزودن و مدیریت کاتالوگ لباس‌ها فعال گردد.
              </p>
            </div>

            <form onSubmit={handleOwnerLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[11px] text-luxury-300 font-bold text-right">رمز عبور ورود:</label>
                <div className="relative flex items-center">
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      setPasscodeError(null);
                    }}
                    placeholder="رمز عبور طراح را وارد کنید..."
                    className="w-full bg-[#050505] text-white placeholder-luxury-600 text-xs py-3 px-3.5 pr-9 text-right rounded-xl border border-luxury-800 outline-none focus:border-gold-500/50 transition-all font-mono"
                    autoFocus
                  />
                  <Key className="w-4 h-4 text-luxury-500 absolute pr-2.5" />
                </div>
                {passcodeError && (
                  <p className="text-[10px] text-rose-450 mt-1 text-right">{passcodeError}</p>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all cursor-pointer"
                >
                  ورود و تأیید هویت
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOwnerModalOpen(false);
                    setPasscode('');
                    setPasscodeError(null);
                  }}
                  className="px-4 py-2.5 bg-luxury-900 hover:bg-luxury-850 hover:text-white border border-luxury-800 rounded-xl text-xs text-luxury-300 transition-all cursor-pointer"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Garment Detail and Size Matrix Modal ("بخش انتخاب لباس برای پرو وقتی میزنی روی عکس قشنگ باز بشه") */}
      {previewGarment && (
        <div className="fixed inset-0 bg-[#000000]/90 backdrop-blur-md z-50 flex items-center justify-center p-4 antialiased overflow-y-auto">
          <div className="bg-[#0b0b0d] border border-gold-500/20 max-w-2xl w-full rounded-3xl shadow-2xl p-6 relative my-10 text-right overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-radial-gradient from-gold-500/5 to-transparent rounded-full opacity-60 pointer-events-none" />
            
            <div className="flex justify-between items-center border-b border-luxury-800 pb-4 mb-5">
              <button 
                onClick={() => setPreviewGarment(null)}
                className="p-1 px-2.5 rounded-lg bg-luxury-900 border border-luxury-800 hover:bg-luxury-800 hover:text-white text-luxury-300 text-xs font-black transition-all cursor-pointer"
              >
                ✕ بستن دتایل
              </button>
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Shirt className="w-4.5 h-4.5 text-gold-400" />
                <span>نمای تفصیلی و کیفیت بافت پارچه کالکشن FITO</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Image and quick pricing */}
              <div>
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-luxury-850 bg-luxury-950 shadow-inner">
                  <img 
                    src={previewGarment.image} 
                    alt={previewGarment.name} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-luxury-950 via-transparent to-transparent opacity-65" />
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center">
                    <span className="text-xs bg-gold-400 text-slate-950 font-black px-3 py-1 rounded-lg">
                      {previewGarment.price}
                    </span>
                    <span className="text-[10px] bg-luxury-900 text-gold-300 border border-luxury-800 px-2 py-1 rounded-md">
                      طراحی کالکشن {previewGarment.gender === 'male' ? 'آقایان' : previewGarment.gender === 'female' ? 'بانوان' : 'مشترک'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Specifications & Fit recommendations */}
              <div className="flex flex-col justify-between">
                <div>
                  <h4 className="text-base font-black text-white mb-2 leading-tight">{previewGarment.name}</h4>
                  
                  <div className="flex gap-2 mb-3">
                    <span className="text-[10px] bg-gold-400/5 text-gold-400 border border-gold-400/20 px-2.5 py-0.5 rounded-full font-bold">
                      کتگوری: {previewGarment.category === 'shirt' ? 'پیراهن' : previewGarment.category === 'jacket' ? 'کت و ژاکت' : previewGarment.category === 'pants' ? 'شلوار' : 'سایر پوشیدنی‌ها'}
                    </span>
                    {previewGarment.color && (
                      <span className="text-[10px] bg-luxury-800 text-luxury-300 px-2.5 py-0.5 rounded-full">
                        تک‌رنگ: {previewGarment.color}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-luxury-350 leading-relaxed text-justify mb-4">{previewGarment.description}</p>
                  
                  {/* Detailed specs box */}
                  <div className="p-3 bg-[#0d0d10] border border-luxury-850 rounded-xl mb-4text-right">
                    <h5 className="text-[11px] font-black text-gold-400/90 mb-1 flex items-center justify-end gap-1">
                      <span>جزئیات دوخت و متریال لوکس فیتو</span>
                      <Info className="w-3.5 h-3.5 text-gold-400" />
                    </h5>
                    <p className="text-[11.5px] text-luxury-250 leading-relaxed text-right">{previewGarment.specs}</p>
                  </div>
                </div>

                {/* Size Chart grid */}
                <div className="space-y-1.5">
                  <span className="text-[11px] tracking-wider uppercase font-black text-luxury-400 block text-right">جدول اندازه خیاطی دقیق لباس (سانتی‌متر):</span>
                  <div className="overflow-hidden border border-luxury-850 rounded-xl bg-[#060607]">
                    <table className="w-full text-[10.5px] text-right font-sans">
                      <thead>
                        <tr className="bg-luxury-900 text-luxury-400 border-b border-luxury-850">
                          <th className="p-2 font-bold text-center">سایز</th>
                          <th className="p-2 text-center">عرض سرشانه</th>
                          <th className="p-2 text-center">دور سینه</th>
                          <th className="p-2 text-center">دور باسن</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-luxury-850/60 text-luxury-200">
                        {previewGarment.sizeChart.map((row) => (
                          <tr key={row.size} className="hover:bg-luxury-900/40">
                            <td className="p-2 text-gold-400 font-black text-center">{row.size}</td>
                            <td className="p-2 text-center font-mono">{row.shoulder} cm</td>
                            <td className="p-2 text-center font-mono">{row.chest} cm</td>
                            <td className="p-2 text-center font-mono">{row.hip} cm</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={() => {
                      setSelectedItem(previewGarment);
                      setPreviewGarment(null);
                      // Reset analysis for direct click-to-try convenience
                      setAnalysisResult(null);
                    }}
                    className="w-full py-3 bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-gold-550/10 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sliders className="w-4 h-4 text-slate-950" />
                    <span>انتخاب این طرح برای آغاز پرو و تحلیل هوشمند</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
