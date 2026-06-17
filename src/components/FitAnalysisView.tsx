/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FitAnalysis, ClothingItem, UserMeasurements } from '../types';
import { CheckCircle2, AlertCircle, Sparkles, Ruler, Compass, MessageSquare, FileText } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';

interface FitAnalysisViewProps {
  analysis: FitAnalysis;
  selectedSize: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  garment: ClothingItem;
  measurements: UserMeasurements;
}

export const FitAnalysisView: React.FC<FitAnalysisViewProps> = ({
  analysis,
  selectedSize,
  garment,
  measurements,
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 85) return { text: 'text-gold-400', border: 'border-gold-500/30', bg: 'bg-gold-500/10', progress: 'stroke-gold-400' };
    if (score >= 65) return { text: 'text-gold-200/90', border: 'border-gold-400/20', bg: 'bg-gold-400/5', progress: 'stroke-gold-200' };
    return { text: 'text-rose-400', border: 'border-rose-500/20', bg: 'bg-rose-500/5', progress: 'stroke-rose-500' };
  };

  const colors = getScoreColor(analysis.overallScore);

  // Locate the clothing measurements for the selected size
  const clothSpec = garment.sizeChart.find((chart) => chart.size === selectedSize);

  const generatePrintReport = () => {
    const formattedDate = new Date().toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const spec = garment.sizeChart.find((chart) => chart.size === selectedSize);
    const reportCode = `FITO-PRO-${Math.floor(Math.random() * 900000 + 100000)}`;

    const htmlContent = `<!DOCTYPE html>
<html dir="rtl" lang="fa">
<head>
  <meta charset="utf-8">
  <title>گزارش آنالیز قامت و سایز پرو مجازی FITO</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;700;900&display=swap');
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: 'Vazirmatn', 'Tahoma', system-ui, sans-serif;
    }
    
    body {
      background-color: #f7f6f2;
      color: #1a1a1c;
      padding: 30px;
      line-height: 1.6;
    }

    .print-control-bar {
      max-width: 820px;
      margin: 0 auto 20px auto;
      background: #111112;
      color: #dfc27e;
      border: 1px solid #dfc27e/20;
      padding: 14px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }

    .btn-print {
      background: linear-gradient(135deg, #dfc27e 0%, #bb9e5d 100%);
      color: #0d0d0f;
      border: none;
      padding: 10px 22px;
      font-size: 12.5px;
      font-weight: 900;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.25s ease;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .btn-print:hover {
      box-shadow: 0 0 12px rgba(223, 194, 126, 0.4);
      transform: translateY(-1px);
    }

    .report-card {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #dfc27e;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
      position: relative;
      padding: 45px;
      border-radius: 20px;
    }

    .brand-lettering {
      font-size: 32px;
      font-weight: 900;
      color: #111112;
      letter-spacing: 2.5px;
      line-height: 1;
    }

    .brand-subtitle {
      font-size: 11px;
      color: #8a7342;
      margin-top: 6px;
      font-weight: 700;
    }

    .report-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #eef0eb;
      padding-bottom: 24px;
      margin-bottom: 28px;
    }

    .report-meta {
      text-align: left;
      font-size: 11.5px;
      color: #555558;
      line-height: 1.8;
    }

    .meta-item {
      margin-bottom: 2px;
    }

    .garment-info-row {
      display: flex;
      gap: 20px;
      align-items: center;
      margin-bottom: 25px;
      background: #faf9f6;
      padding: 18px;
      border-radius: 14px;
      border: 1px solid #ebe9e3;
    }

    .garment-img {
      width: 65px;
      height: 85px;
      object-fit: cover;
      border-radius: 8px;
      border: 1px solid #dfc27e/40;
    }

    .garment-details h4 {
      font-size: 14.5px;
      font-weight: 900;
      color: #111112;
    }

    .garment-details p {
      font-size: 11.5px;
      color: #6a6a6d;
      margin-top: 4px;
    }

    .grid-container {
      display: grid;
      grid-template-columns: 2fr 3fr;
      gap: 28px;
      margin-bottom: 28px;
    }

    .section-title {
      font-size: 13.5px;
      font-weight: 900;
      color: #1a1a1c;
      border-bottom: 1px solid #eef0eb;
      padding-bottom: 8px;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .section-title::after {
      content: "";
      flex-grow: 1;
      height: 1px;
      background: #dfc27e;
      margin-right: 8px;
    }

    .overview-box {
      background: #fdfdfc;
      border: 1px solid #ebe9e3;
      padding: 22px;
      border-radius: 14px;
      text-align: center;
      position: relative;
    }

    .score-round {
      width: 104px;
      height: 104px;
      border-radius: 50%;
      border: 5px solid #dfc27e;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 16px auto;
      background: #ffffff;
    }

    .score-value {
      font-size: 34px;
      font-weight: 950;
      color: #8a7342;
    }

    .recommended-size-box {
      background: #111112;
      color: #dfc27e;
      padding: 12px;
      border-radius: 10px;
      margin-top: 14px;
    }

    .size-label {
      font-size: 11px;
      display: block;
      opacity: 0.85;
      margin-bottom: 2px;
    }

    .size-badge {
      font-size: 26px;
      font-weight: 900;
      font-family: monospace;
    }

    .measurements-table {
      width: 100%;
      border-collapse: collapse;
    }

    .measurements-table th {
      background: #faf9f6;
      font-size: 11px;
      font-weight: bold;
      color: #555558;
      text-align: right;
      padding: 9px 12px;
      border: 1px solid #ebe9e3;
    }

    .measurements-table td {
      padding: 10.5px 12px;
      font-size: 11.5px;
      border: 1px solid #ebe9e3;
    }

    .m-title {
      font-weight: bold;
      color: #1a1a1c;
    }

    .m-val {
      font-family: monospace;
      color: #555558;
    }

    .m-fit {
      font-weight: bold;
      color: #8a7342;
      text-align: left;
    }

    .text-box {
      background: #fdfdfc;
      border: 1px solid #eef0eb;
      border-right: 4px solid #dfc27e;
      padding: 18px;
      border-radius: 10px;
      font-size: 11.5px;
      line-height: 1.75;
      text-align: justify;
      margin-bottom: 24px;
    }

    .report-footer {
      margin-top: 45px;
      border-top: 1px solid #dfc27e;
      padding-top: 24px;
      text-align: center;
      font-size: 11px;
      color: #8a7342;
    }

    .footer-logo {
      font-size: 18px;
      font-weight: 900;
      letter-spacing: 2px;
      color: #111112;
      margin-bottom: 8px;
    }

    @media print {
      body {
        background-color: #ffffff;
        padding: 0;
      }
      .report-card {
        border: none;
        box-shadow: none;
        padding: 0;
      }
      .print-control-bar {
        display: none;
      }
    }
  </style>
</head>
<body>
  <div class="print-control-bar" id="no-print">
    <div>
      <span style="font-size: 13px; font-weight: bold; block">گزارش کالیبراسیون و فیت‌ریت قامت دیجیتال</span>
      <span style="font-size: 10px; opacity: 0.8; display: block; margin-top: 2px;">برای بهترین نتیجه کیفیت، چاپگر را روی رنگی و Save to PDF تنظیم کنید.</span>
    </div>
    <button class="btn-print" onclick="window.print()">
      چاپ گزارش / ذخیره PDF 🖨️
    </button>
  </div>

  <div class="report-card">
    <div class="report-header">
      <div>
        <div class="brand-lettering">FITO</div>
        <div class="brand-subtitle">سیستم پویانمایی قامت ۳بعدی و آنکادره دیجیتال</div>
      </div>
      <div class="report-meta">
        <div class="meta-item"><b>کد یکتای اصالت:</b> ${reportCode}</div>
        <div class="meta-item"><b>تاریخ آنالیز:</b> ${formattedDate}</div>
        <div class="meta-item"><b>قواره انتخابی مشتری:</b> سایز ${selectedSize}</div>
      </div>
    </div>

    <div class="garment-info-row">
      <img src="${garment.image}" class="garment-img" alt="${garment.name}">
      <div class="garment-details">
        <h4>محصول مورد بررسی: ${garment.name}</h4>
        <p>دسته‌بندی: ${garment.category === 'tshirt' ? 'تیشرت و بالاتنه لوکس' : garment.category === 'jeans' ? 'شلوار دوز و پایین‌تنه' : 'نیم‌تنه و سایر البسه'}</p>
        <p>شناسه کالکشن: FITO-${garment.id}</p>
      </div>
    </div>

    <div class="grid-container">
      <div>
        <div class="section-title">برآورد نهایی تناسب</div>
        <div class="overview-box">
          <span style="font-size: 10.5px; color: #6a6a6d; font-weight: bold;">درصد انطباق فیت‌ریت (Fit Rate)</span>
          <div class="score-round">
            <div class="score-value">${analysis.overallScore}%</div>
          </div>
          <div class="recommended-size-box">
            <span class="size-label">پیشنهاد سایز خیاطی fito</span>
            <span class="size-badge">${analysis.recommendedSize}</span>
          </div>
        </div>
      </div>

      <div>
        <div class="section-title">گزارش سنجش ابعاد قامت</div>
        <table class="measurements-table">
          <thead>
            <tr>
              <th>منطقه الگوی تن</th>
              <th>اندازه بدن شما</th>
              <th>ابعاد قواره الگو</th>
              <th>نتیجه ایستایی</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="m-title">عرض شانه</td>
              <td class="m-val">${measurements.shoulder}cm</td>
              <td class="m-val">${spec?.shoulder ? spec.shoulder + 'cm' : '-'}</td>
              <td class="m-fit">${analysis.shoulderFit}</td>
            </tr>
            <tr>
              <td class="m-title">دور سینه</td>
              <td class="m-val">${measurements.chest}cm</td>
              <td class="m-val">${spec?.chest ? spec.chest + 'cm' : '-'}</td>
              <td class="m-fit">${analysis.chestFit}</td>
            </tr>
            <tr>
              <td class="m-title">دور کمر</td>
              <td class="m-val">${measurements.waist}cm</td>
              <td class="m-val">${spec?.waist ? spec.waist + 'cm' : '-'}</td>
              <td class="m-fit">${analysis.waistFit}</td>
            </tr>
            <tr>
              <td class="m-title">دور باسن</td>
              <td class="m-val">${measurements.hip}cm</td>
              <td class="m-val">${spec?.hip ? spec.hip + 'cm' : '-'}</td>
              <td class="m-fit">${analysis.hipFit}</td>
            </tr>
            <tr>
              <td class="m-title">ارتفاع قامت / قد</td>
              <td class="m-val">${measurements.height}cm</td>
              <td class="m-val">${spec?.height ? spec.height + 'cm' : '-'}</td>
              <td class="m-fit">${analysis.heightFit}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="section-title">تحلیل ایستایی قواره بر اندام</div>
    <div class="text-box">
      ${analysis.suitabilityText}
    </div>

    <div class="section-title">توصیه استایلیست شخصی هوش مصنوعی fito</div>
    <div class="text-box" style="border-right-color: #111112;">
      ${analysis.stylistAdvice}
    </div>

    <div class="report-footer">
      <div class="footer-logo font-serif">FITO</div>
      <p>سامانه ملی پرو و آنالیز سایز قامت آنلاین مزون پوشاک فیتو © تمامی حقوق مادی و معنوی محفوظ است.</p>
      <p style="margin-top: 6px; font-size: 10px; opacity: 0.85;">پیکربندی هویت مجازی به صورت محلی ذخیره گردیده است | کانال رسمی: t.me/poushakfito | اینستاگرام: @poushakfito</p>
    </div>
  </div>

  <script>
    // Trigger print layout quickly after loading
    window.addEventListener('load', () => {
      setTimeout(() => {
        window.print();
      }, 400);
    });
  </script>
</body>
</html>`;

    // Try to open a clean printable window
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
    } else {
      // Fallback: Create downloadable self-contained report to bypass popups
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `گزارش-آنالیز-فیتو-${garment.name.replace(/\s+/g, '-')}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="space-y-6" id="fit-analysis-view-container">
      {/* Dynamic Print & PDF Export Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-luxury-950/80 via-luxury-900 to-luxury-950/80 p-4 rounded-2xl border border-gold-500/10 shadow-lg antialiased">
        <div className="text-right space-y-0.5">
          <span className="text-xs font-black text-gold-400 block">گزارش رسمی و تحلیل مهندسی کالیبراسیون قامت</span>
          <span className="text-[10px] text-luxury-400">شامل انطباق ابعاد شانه، سینه، فیت‌ریت و توصیه اختصاصی طراح</span>
        </div>
        <button
          onClick={generatePrintReport}
          id="btn-generate-pdf-report"
          className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-gold-500/5 cursor-pointer flex items-center justify-center gap-2 transition-all hover:scale-102 select-none"
        >
          <FileText className="w-4 h-4" />
          <span>دریافت گزارش PDF / چاپی</span>
        </button>
      </div>

      {/* Overview Cards (Score & Size Recommendation) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Score Ring */}
        <div className={`md:col-span-5 bg-luxury-900 rounded-2.5xl p-6 border ${colors.border} flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden`}>
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-radial-gradient from-gold-500/5 to-transparent rounded-full opacity-60 pointer-events-none" />
          
          <span className="text-[10px] font-bold text-luxury-400 tracking-wider mb-4 block uppercase font-mono">برآورد نهایی فیت و استایل</span>
          
          <div className="relative w-32 h-32 flex items-center justify-center">
            {/* SVG Progress Circle */}
            <svg className="absolute w-full h-full transform -rotate-90 animate-[spin_5s_linear_infinite_paused]">
              <circle
                cx="64"
                cy="64"
                r="56"
                className="stroke-luxury-800"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                className={`transition-all duration-1000 ease-out ${colors.progress}`}
                strokeWidth="7"
                fill="transparent"
                strokeDasharray={351.8}
                strokeDashoffset={351.8 - (351.8 * analysis.overallScore) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="text-center relative z-10 w-full flex flex-col items-center">
              <span className="text-4xl font-extrabold text-white font-mono tracking-tighter">
                <AnimatedCounter value={analysis.overallScore} usePersian={false} />
              </span>
              <span className="text-luxury-500 text-xs block">از ۱۰۰</span>
            </div>
          </div>

          <div className="mt-4">
            <span className={`text-[10.5px] font-bold px-3 py-1.5 rounded-full ${colors.bg} ${colors.text} border border-gold-500/10`}>
              {analysis.overallScore >= 85 ? 'تناسب فوق‌العاده و بی‌نظیر' : analysis.overallScore >= 65 ? 'تناسب مطلوب و تایید شده' : 'تناسب ضعیف (اصلاح کنید)'}
            </span>
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="md:col-span-7 bg-gradient-to-br from-luxury-900 to-luxury-950 text-white rounded-2.5xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between border border-[#dfc27e]/15">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <Sparkles className="w-40 h-40 text-gold-400" />
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-gold-300 text-xs font-bold mb-2">
              <Sparkles className="w-4 h-4 animate-pulse text-gold-400" />
              <span>پیشنهاد دوخت و قواره طلایی کاتالوگ</span>
            </div>

            <h3 className="text-lg md:text-xl font-bold mb-3 text-white leading-relaxed flex items-center gap-2">
              سایز پیشنهادی برای شما:
              <span className="text-2xl font-extrabold text-gold-300 inline-block px-3.5 py-0.5 bg-gold-400/10 rounded-xl font-mono border border-gold-500/30 align-middle">
                {analysis.recommendedSize}
              </span>
            </h3>

            <p className="text-luxury-300 text-xs leading-relaxed mb-4 text-justify">
              سیستم به روش آنالیز تفاوت ابعاد بدنی شما (شانه، سینه، کمر، باسن) با الگوی لباس تشخیص داده است که سایز پیشنهادی ایده‌آل‌ترین فرم ایست را روی اندام شما خواهد داشت.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-luxury-800 pt-4 text-xs">
            <div>
              <span className="text-luxury-400 block mb-1">سایز پرو شده فعلی:</span>
              <span className="font-bold text-slate-200 bg-luxury-800 border border-luxury-700 px-2.5 py-1 rounded font-mono">{selectedSize}</span>
            </div>
            <div>
              <span className="text-luxury-400 block mb-1">وضعیت تطابق بدنی:</span>
              <span className="font-bold text-slate-200">
                {selectedSize === analysis.recommendedSize ? (
                  <span className="text-gold-300 flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-gold-400" />
                    کاملاً منطبق هستید
                  </span>
                ) : (
                  <span className="text-amber-400 flex items-center gap-1 font-semibold">
                    <AlertCircle className="w-3.5 h-3.5" />
                    تفاوت قواره (آزاد / جذب)
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of details breakdown */}
      <div className="bg-luxury-900 rounded-2.5xl border border-luxury-800 p-6 shadow-md">
        <h4 className="font-bold text-white text-sm md:text-base mb-4 flex items-center gap-2">
          <Ruler className="w-5 h-5 text-gold-400" />
          بررسی موشکافانه ابعاد لباس روی بدن شما
        </h4>

        <div className="space-y-4">
          {/* Shoulder Fit */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-luxury-950 hover:bg-luxury-850 transition-colors border border-luxury-850 gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-gold-400/10 text-gold-300 flex items-center justify-center font-bold text-xs">شانه</span>
              <div>
                <span className="font-semibold text-xs md:text-sm text-white block">عرض شانه لباس روی بدن شما</span>
                <span className="text-[11px] text-luxury-450 font-mono">بدن شما: {measurements.shoulder}cm | لباس: {clothSpec?.shoulder ? `${clothSpec.shoulder}cm` : 'نامشخص'}</span>
              </div>
            </div>
            <div className="text-left">
              <span className="bg-luxury-900 border border-luxury-750/30 font-medium px-3 py-1 rounded-full text-gold-300 text-xs">
                {analysis.shoulderFit}
              </span>
            </div>
          </div>

          {/* Chest Fit */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-luxury-950 hover:bg-luxury-850 transition-colors border border-luxury-850 gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-gold-400/10 text-gold-300 flex items-center justify-center font-bold text-xs">سینه</span>
              <div>
                <span className="font-semibold text-xs md:text-sm text-white block">دور سینه لباس روی بدن شما</span>
                <span className="text-[11px] text-luxury-450 font-mono">بدن شما: {measurements.chest}cm | لباس: {clothSpec?.chest ? `${clothSpec.chest}cm` : 'نامشخص'}</span>
              </div>
            </div>
            <div className="text-left">
              <span className="bg-luxury-900 border border-luxury-750/30 font-medium px-3 py-1 rounded-full text-gold-300 text-xs">
                {analysis.chestFit}
              </span>
            </div>
          </div>

          {/* Waist Fit */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-luxury-950 hover:bg-luxury-850 transition-colors border border-luxury-850 gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-gold-400/10 text-gold-300 flex items-center justify-center font-bold text-xs">کمر</span>
              <div>
                <span className="font-semibold text-xs md:text-sm text-white block">دور کمر لباس روی بدن شما</span>
                <span className="text-[11px] text-luxury-450 font-mono">بدن شما: {measurements.waist}cm | لباس: {clothSpec?.waist ? `${clothSpec.waist}cm` : 'نامشخص'}</span>
              </div>
            </div>
            <div className="text-left">
              <span className="bg-luxury-900 border border-luxury-750/30 font-medium px-3 py-1 rounded-full text-gold-300 text-xs">
                {analysis.waistFit}
              </span>
            </div>
          </div>

          {/* Hip Fit */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-luxury-950 hover:bg-luxury-850 transition-colors border border-luxury-850 gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-gold-400/10 text-gold-300 flex items-center justify-center font-bold text-xs">باسن</span>
              <div>
                <span className="font-semibold text-xs md:text-sm text-white block">دور باسن لباس روی بدن شما</span>
                <span className="text-[11px] text-luxury-450 font-mono">بدن شما: {measurements.hip}cm | لباس: {clothSpec?.hip ? `${clothSpec.hip}cm` : 'نامشخص'}</span>
              </div>
            </div>
            <div className="text-left">
              <span className="bg-luxury-900 border border-luxury-750/30 font-medium px-3 py-1 rounded-full text-gold-300 text-xs">
                {analysis.hipFit}
              </span>
            </div>
          </div>

          {/* Height Fit */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-luxury-950 hover:bg-luxury-850 transition-colors border border-luxury-850 gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-gold-400/10 text-gold-300 flex items-center justify-center font-bold text-xs">قد</span>
              <div>
                <span className="font-semibold text-xs md:text-sm text-white block">آستین، ارتفاع و ایستایی قد لباس</span>
                <span className="text-[11px] text-luxury-450 font-mono">بدن شما: {measurements.height}cm | محدوده بهینه لباس: {clothSpec?.height ? `حدود ${clothSpec.height}cm` : 'نامشخص'}</span>
              </div>
            </div>
            <div className="text-left">
              <span className="bg-luxury-900 border border-luxury-750/30 font-medium px-3 py-1 rounded-full text-gold-300 text-xs">
                {analysis.heightFit}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Styled text & critiques from model */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Style drape suitability */}
        <div className="bg-luxury-900 rounded-2.5xl border border-luxury-800 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-white font-bold text-sm md:text-base">
            <Compass className="w-5 h-5 text-gold-400" />
            <h5>تناسب ایستایی با فرم و استایل خروجی</h5>
          </div>
          <div className="text-xs text-luxury-300 leading-relaxed text-justify bg-luxury-950 p-4 rounded-xl border border-gold-500/10">
            {analysis.suitabilityText}
          </div>
        </div>

        {/* Styling Advice card */}
        <div className="bg-luxury-900 rounded-2.5xl border border-luxury-800 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-white font-bold text-sm md:text-base">
            <MessageSquare className="w-5 h-5 text-gold-300" />
            <h5>توصیه استایلیست شخصی هوش مصنوعی</h5>
          </div>
          <div className="text-xs text-luxury-300 leading-relaxed text-justify bg-luxury-950 p-4 rounded-xl border border-gold-400/10">
            {analysis.stylistAdvice}
          </div>
        </div>
      </div>
    </div>
  );
};
