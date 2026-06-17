import React, { useState } from 'react';
import { Sparkles, Check, AlertCircle, Info, Move, Crosshair, ZoomIn, ZoomOut, ArrowLeftRight, Heart, RefreshCw, Layers } from 'lucide-react';
import { UserMeasurements, ClothingItem } from '../types';

interface BiometricSilhouetteProps {
  measurements: UserMeasurements;
  gender: 'male' | 'female';
  selectedItem: ClothingItem | null;
  selectedSize: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  fitPreference: 'snug' | 'regular' | 'oversized';
}

type BiometricPart = 'shoulder' | 'chest' | 'waist' | 'hip';

export const BiometricSilhouette: React.FC<BiometricSilhouetteProps> = ({
  measurements,
  gender,
  selectedItem,
  selectedSize,
  fitPreference
}) => {
  const [focusedPart, setFocusedPart] = useState<BiometricPart | null>(null);
  const [hoveredPart, setHoveredPart] = useState<BiometricPart | null>(null);
  
  // Side-by-Side size comparison state
  const [compareSize, setCompareSize] = useState<'S' | 'M' | 'L' | 'XL' | 'XXL' | null>(null);

  // Get matching garment chart row for details
  const targetSizeRow = selectedItem?.sizeChart.find(row => row.size === selectedSize);
  const compareSizeRow = compareSize ? selectedItem?.sizeChart.find(row => row.size === compareSize) : null;

  // Compute fit levels
  const getFitStatus = (userVal: number, garmentVal?: number) => {
    if (!garmentVal) return { color: '#888888', label: 'بدون اطلاعات الگو', deviation: 0, status: 'unknown' };

    // Snug vs regular vs oversized changes ideal offset
    const fitOffset = fitPreference === 'snug' ? -3 : fitPreference === 'oversized' ? 6 : 1.5;
    const effectiveGarmentVal = garmentVal + fitOffset;
    
    // Deviation ratio
    const diff = userVal - effectiveGarmentVal;
    
    if (diff > 5) {
      return { 
        color: '#f43f5e', 
        label: `${Math.abs(Math.round(diff))}cm تنگ / فشار بالا 🔴`, 
        deviation: diff, 
        status: 'tight',
        bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
        textColor: 'text-rose-400',
        advice: 'سایز مجاور بزرگتر یا تغییر سلیقه به قواره معمولی پیشنهاد می‌شود تا جلوی کشیدگی افراطی دوخت شانه و سینه گرفته شود.'
      };
    } else if (diff < -15) {
      return { 
        color: '#a855f7', 
        label: `${Math.abs(Math.round(diff))}cm گشاد و لش 🟣`, 
        deviation: diff, 
        status: 'baggy',
        bg: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
        textColor: 'text-purple-400',
        advice: 'قواره کاملاً آزاد، رها و اوور‌سایز به سبک کژوال امروزی. برای راحتی کاربری طولانی‌مدت به غایت فوق‌العاده است.'
      };
    } else if (diff > 1) {
      return { 
        color: '#f59e0b', 
        label: 'کمی جذب / چسبیده 🟡', 
        deviation: diff, 
        status: 'snug',
        bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
        textColor: 'text-amber-400',
        advice: 'پرو جذب و اندامی جهت نمایش کادره قامت. پارچه محصول اندکی کشسانی ایجاد می‌کند.'
      };
    } else {
      return { 
        color: '#10b981', 
        label: 'تناسب طلایی / آزاد 🟢', 
        deviation: diff, 
        status: 'perfect',
        bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        textColor: 'text-emerald-400',
        advice: 'توازن ارگونومیک بی‌نظیر. ریزش پارچه به طرز طبیعی و گران‌قیمتی روی این نقطه بدن قرار می‌گیرد.'
      };
    }
  };

  const getFitFactor = (sizeRow: any) => {
    if (!sizeRow) return 100;
    let scores = [];
    const shStatus = getFitStatus(measurements.shoulder, sizeRow.shoulder);
    const chStatus = getFitStatus(measurements.chest, sizeRow.chest);
    const waStatus = getFitStatus(measurements.waist, sizeRow.waist);
    const hpStatus = getFitStatus(measurements.hip, sizeRow.hip);

    const matchScore = (status: string) => {
      if (status === 'perfect') return 100;
      if (status === 'snug') return 88;
      if (status === 'baggy') return 75;
      return 60; // tight
    };

    scores.push(matchScore(shStatus.status));
    scores.push(matchScore(chStatus.status));
    scores.push(matchScore(waStatus.status));
    scores.push(matchScore(hpStatus.status));

    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  };

  const shoulderFit = getFitStatus(measurements.shoulder, targetSizeRow?.shoulder);
  const chestFit = getFitStatus(measurements.chest, targetSizeRow?.chest);
  const waistFit = getFitStatus(measurements.waist, targetSizeRow?.waist);
  const hipFit = getFitStatus(measurements.hip, targetSizeRow?.hip);

  const getPartDetails = (part: BiometricPart) => {
    const mainStatus = getFitStatus(measurements[part], targetSizeRow?.[part]);
    const compStatus = compareSizeRow ? getFitStatus(measurements[part], compareSizeRow?.[part]) : null;

    let icon = '📐';
    let name = '';
    switch (part) {
      case 'shoulder': name = 'عرض سرشانه'; icon = '📐'; break;
      case 'chest': name = 'دور سینه'; icon = '🎽'; break;
      case 'waist': name = 'دور کمر'; icon = '⏳'; break;
      case 'hip': name = 'دور باسن'; icon = '📏'; break;
    }

    return { 
      name, 
      user: measurements[part], 
      garment: targetSizeRow?.[part], 
      fit: mainStatus, 
      icon,
      compGarment: compareSizeRow?.[part],
      compFit: compStatus
    };
  };

  // SVG Scalers based on User Measurements
  const scaleX = (val: number, ref: number) => {
    const ratio = val / ref;
    return Math.max(0.75, Math.min(1.3, ratio));
  };

  const shScale = scaleX(measurements.shoulder, 42);
  const chScale = scaleX(measurements.chest, 95);
  const waScale = scaleX(measurements.waist, 80);
  const hpScale = scaleX(measurements.hip, 95);

  // SVG Paths of Body parts dynamically calculated
  const widthBase = 150;
  const leftShoulderX = widthBase - 40 * shScale;
  const rightShoulderX = widthBase + 40 * shScale;
  
  const leftChestX = widthBase - 36 * chScale;
  const rightChestX = widthBase + 36 * chScale;

  const leftWaistX = widthBase - 25 * waScale;
  const rightWaistX = widthBase + 25 * waScale;

  const leftHipX = widthBase - 32 * hpScale;
  const rightHipX = widthBase + 32 * hpScale;

  // Vertical offsets representing height
  const headY = 45;
  const neckY = 70;
  const shoulderY = 90;
  const chestY = 135;
  const waistY = 185;
  const hipY = 235;
  const crotchY = 270;
  const kneeY = 350;
  const ankleY = 430;

  // Visual simulation of T-shirt pattern contour compared to user's physical parameters
  const getGarmentRingRadius = (userVal: number, garmentVal: number | undefined, scaleVal: number, baseRadius: number) => {
    if (!garmentVal || !userVal) return baseRadius * scaleVal;
    // Calculate proportional visual radius representing garment size vs body size
    return Math.max(10, Math.min(110, (garmentVal / userVal) * (baseRadius * scaleVal)));
  };

  const overallScore = getFitFactor(targetSizeRow);
  const compScore = compareSizeRow ? getFitFactor(compareSizeRow) : null;

  // Get active highlighted part details
  const activePart = focusedPart || hoveredPart;
  const activeDetails = activePart ? getPartDetails(activePart) : null;

  // Helper to render interactive mannequin
  const renderMannequinSVG = (
    sizeSymbol: 'S' | 'M' | 'L' | 'XL' | 'XXL',
    sizeRow: any,
    label: string,
    isPromo: boolean
  ) => {
    if (!sizeRow) return null;

    const shFitLocal = getFitStatus(measurements.shoulder, sizeRow.shoulder);
    const chFitLocal = getFitStatus(measurements.chest, sizeRow.chest);
    const waFitLocal = getFitStatus(measurements.waist, sizeRow.waist);
    const hpFitLocal = getFitStatus(measurements.hip, sizeRow.hip);

    const rSh = getGarmentRingRadius(measurements.shoulder, sizeRow.shoulder, shScale, 40);
    const rCh = getGarmentRingRadius(measurements.chest, sizeRow.chest, chScale, 36);
    const rWa = getGarmentRingRadius(measurements.waist, sizeRow.waist, waScale, 25);
    const rHp = getGarmentRingRadius(measurements.hip, sizeRow.hip, hpScale, 32);

    return (
      <div className={`flex-1 flex flex-col items-center relative ${isPromo ? 'border-r border-luxury-850/50' : ''}`}>
        
        {/* Mannequin Size Label Badge */}
        <div className="absolute top-2 z-10 px-3 py-1 bg-black/80 border border-gold-500/20 rounded-full text-center shadow-lg flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />
          <span className="text-[10px] text-luxury-300 font-bold block">
            {label}: <strong className="text-gold-400 font-mono text-xs">{sizeSymbol}</strong>
          </span>
        </div>

        <div 
          className="w-full text-center flex items-center justify-center transition-all duration-700 ease-out transform pointer-events-auto"
          style={{
            transform: focusedPart === 'shoulder' ? 'scale(1.8) translateY(60px)'
                     : focusedPart === 'chest' ? 'scale(1.8) translateY(20px)'
                     : focusedPart === 'waist' ? 'scale(1.9) translateY(-30px)'
                     : focusedPart === 'hip' ? 'scale(1.9) translateY(-80px)'
                     : 'scale(1) translateY(0)'
          }}
        >
          <svg 
            width="100%" 
            height="330" 
            viewBox="0 0 300 460" 
            className="w-full max-h-[330px] transition-all duration-300"
          >
            <defs>
              <filter id="neon-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="active-lens" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <radialGradient id="body_gradient" cx="50%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#1e1e2d" stopOpacity="0.9" />
                <stop offset="60%" stopColor="#0d0d14" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#040406" />
              </radialGradient>
            </defs>

            {/* Symmetry lines */}
            <line x1={widthBase} y1={headY - 20} x2={widthBase} y2={ankleY} stroke="rgba(228,195,126,0.06)" strokeWidth="1" strokeDasharray="3,3" />

            {/* Draw Model Body Shape based on Measurements */}
            <path
              d={`
                M ${widthBase} ${headY - 20}
                C ${widthBase - 15} ${headY - 20}, ${widthBase - 18} ${headY - 10}, ${widthBase - 16} ${headY}
                C ${widthBase - 13} ${headY + 12}, ${widthBase - 11} ${neckY - 12}, ${widthBase - 9} ${neckY}
                L ${leftShoulderX} ${shoulderY}
                C ${leftShoulderX - 10} ${shoulderY + 10}, ${leftChestX - 5} ${chestY - 15}, ${leftChestX} ${chestY}
                C ${leftChestX + 3} ${chestY + 15}, ${leftWaistX - 2} ${waistY - 15}, ${leftWaistX} ${waistY}
                C ${leftWaistX + 2} ${waistY + 15}, ${leftHipX - 3} ${hipY - 15}, ${leftHipX} ${hipY}
                L ${leftHipX - 2} ${crotchY}
                L ${widthBase - 13} ${crotchY}
                L ${widthBase - 9} ${kneeY - 10}
                L ${widthBase - 11} ${ankleY}
                L ${widthBase + 11} ${ankleY}
                L ${widthBase + 9} ${kneeY - 10}
                L ${widthBase + 13} ${crotchY}
                L ${rightHipX + 2} ${crotchY}
                L ${rightHipX} ${hipY}
                C ${rightHipX + 3} ${hipY - 15}, ${rightWaistX - 2} ${waistY + 15}, ${rightWaistX} ${waistY}
                C ${rightWaistX + 2} ${waistY - 15}, ${rightChestX - 3} ${chestY + 15}, ${rightChestX} ${chestY}
                C ${rightChestX + 5} ${chestY - 15}, ${rightShoulderX + 10} ${shoulderY + 10}, ${rightShoulderX} ${shoulderY}
                L ${widthBase + 9} ${neckY}
                C ${widthBase + 11} ${neckY - 12}, ${widthBase + 13} ${headY + 12}, ${widthBase + 16} ${headY}
                C ${widthBase + 18} ${headY - 10}, ${widthBase + 15} ${headY - 20}, ${widthBase} ${headY - 20}
                Z
              `}
              fill="url(#body_gradient)"
              stroke={focusedPart ? 'rgba(228,195,126,0.15)' : '#e4c37e'}
              strokeWidth={focusedPart ? '1' : '1.5'}
              className="opacity-95"
            />

            {/* Glowing Rings corresponding to the exact scale of selected Size Row */}
            {/* 1. Shoulder ring */}
            <g
              className="transition-all duration-300 cursor-pointer"
              onMouseEnter={() => setHoveredPart('shoulder')}
              onMouseLeave={() => setHoveredPart(null)}
              onClick={(e) => {
                e.stopPropagation();
                setFocusedPart(focusedPart === 'shoulder' ? null : 'shoulder');
              }}
            >
              <ellipse 
                cx={widthBase} 
                cy={shoulderY} 
                rx={rSh + 4} 
                ry="5" 
                fill={focusedPart === 'shoulder' ? 'rgba(253, 224, 71, 0.15)' : 'transparent'} 
                stroke={shFitLocal.color} 
                strokeWidth={focusedPart === 'shoulder' ? '3.5' : hoveredPart === 'shoulder' ? '3' : '2'} 
                filter={focusedPart === 'shoulder' ? 'url(#active-lens)' : 'url(#neon-glow)'}
              />
              <circle cx={widthBase - rSh} cy={shoulderY} r={focusedPart === 'shoulder' ? "4.5" : "3"} fill="#ffffff" stroke={shFitLocal.color} strokeWidth="1.5" />
              <circle cx={widthBase + rSh} cy={shoulderY} r={focusedPart === 'shoulder' ? "4.5" : "3"} fill="#ffffff" stroke={shFitLocal.color} strokeWidth="1.5" />
              <text x={widthBase} y={shoulderY - 12} fill="#ffd700" fontSize="8" fontWeight="black" textAnchor="middle" className="select-none">
                {sizeRow.shoulder}cm الگو
              </text>
            </g>

            {/* 2. Chest Ring */}
            <g
              className="transition-all duration-300 cursor-pointer"
              onMouseEnter={() => setHoveredPart('chest')}
              onMouseLeave={() => setHoveredPart(null)}
              onClick={(e) => {
                e.stopPropagation();
                setFocusedPart(focusedPart === 'chest' ? null : 'chest');
              }}
            >
              <ellipse 
                cx={widthBase} 
                cy={chestY} 
                rx={rCh + 5} 
                ry="6" 
                fill={focusedPart === 'chest' ? 'rgba(253, 224, 71, 0.15)' : 'transparent'} 
                stroke={chFitLocal.color} 
                strokeWidth={focusedPart === 'chest' ? '3.5' : hoveredPart === 'chest' ? '3' : '2'} 
                filter={focusedPart === 'chest' ? 'url(#active-lens)' : 'url(#neon-glow)'}
              />
              <circle cx={widthBase - rCh} cy={chestY} r={focusedPart === 'chest' ? "4.5" : "3"} fill="#ffffff" stroke={chFitLocal.color} strokeWidth="1.5" />
              <circle cx={widthBase + rCh} cy={chestY} r={focusedPart === 'chest' ? "4.5" : "3"} fill="#ffffff" stroke={chFitLocal.color} strokeWidth="1.5" />
              <text x={widthBase} y={chestY - 13} fill="#ffd700" fontSize="8" fontWeight="black" textAnchor="middle" className="select-none">
                {sizeRow.chest}cm الگو
              </text>
            </g>

            {/* 3. Waist Ring */}
            <g
              className="transition-all duration-300 cursor-pointer"
              onMouseEnter={() => setHoveredPart('waist')}
              onMouseLeave={() => setHoveredPart(null)}
              onClick={(e) => {
                e.stopPropagation();
                setFocusedPart(focusedPart === 'waist' ? null : 'waist');
              }}
            >
              <ellipse 
                cx={widthBase} 
                cy={waistY} 
                rx={rWa + 4} 
                ry="5" 
                fill={focusedPart === 'waist' ? 'rgba(253, 224, 71, 0.15)' : 'transparent'} 
                stroke={waFitLocal.color} 
                strokeWidth={focusedPart === 'waist' ? '3.5' : hoveredPart === 'waist' ? '3' : '2'} 
                filter={focusedPart === 'waist' ? 'url(#active-lens)' : 'url(#neon-glow)'}
              />
              <circle cx={widthBase - rWa} cy={waistY} r={focusedPart === 'waist' ? "4.5" : "3"} fill="#ffffff" stroke={waFitLocal.color} strokeWidth="1.5" />
              <circle cx={widthBase + rWa} cy={waistY} r={focusedPart === 'waist' ? "4.5" : "3"} fill="#ffffff" stroke={waFitLocal.color} strokeWidth="1.5" />
              <text x={widthBase} y={waistY - 11} fill="#ffd700" fontSize="8" fontWeight="black" textAnchor="middle" className="select-none">
                {sizeRow.waist}cm الگو
              </text>
            </g>

            {/* 4. Hip Ring */}
            <g
              className="transition-all duration-300 cursor-pointer"
              onMouseEnter={() => setHoveredPart('hip')}
              onMouseLeave={() => setHoveredPart(null)}
              onClick={(e) => {
                e.stopPropagation();
                setFocusedPart(focusedPart === 'hip' ? null : 'hip');
              }}
            >
              <ellipse 
                cx={widthBase} 
                cy={hipY} 
                rx={rHp + 5} 
                ry="6" 
                fill={focusedPart === 'hip' ? 'rgba(253, 224, 71, 0.15)' : 'transparent'} 
                stroke={hpFitLocal.color} 
                strokeWidth={focusedPart === 'hip' ? '3.5' : hoveredPart === 'hip' ? '3' : '2'} 
                filter={focusedPart === 'hip' ? 'url(#active-lens)' : 'url(#neon-glow)'}
              />
              <circle cx={widthBase - rHp} cy={hipY} r={focusedPart === 'hip' ? "4.5" : "3"} fill="#ffffff" stroke={hpFitLocal.color} strokeWidth="1.5" />
              <circle cx={widthBase + rHp} cy={hipY} r={focusedPart === 'hip' ? "4.5" : "3"} fill="#ffffff" stroke={hpFitLocal.color} strokeWidth="1.5" />
              <text x={widthBase} y={hipY - 13} fill="#ffd700" fontSize="8" fontWeight="black" textAnchor="middle" className="select-none">
                {sizeRow.hip}cm الگو
              </text>
            </g>
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col bg-luxury-900 border border-luxury-800/80 rounded-3xl p-5 shadow-xl relative overflow-hidden h-full group hover:border-gold-500/20 hover:shadow-2xl hover:shadow-gold-550/[0.015] transition-all duration-300">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-l from-gold-400/40 to-transparent" />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 border-b border-luxury-800/40 pb-3">
        <div className="space-y-1 text-right">
          <h3 className="text-luxury-300 text-xs font-black uppercase tracking-wider flex items-center gap-2 text-gold-400">
            <Move className="w-4.5 h-4.5 text-gold-450 animate-pulse" />
            شبیه‌ساز و مقایسه کننده دو طرفه (Side-by-Side) قامت fito
          </h3>
          <p className="text-[10px] text-luxury-400 leading-none">تطبیق بیومتریک و اندازه‌های الگو بر کالبد و اسکلت توری زنده</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          {/* Side by Side activator */}
          <button
            onClick={() => {
              if (compareSize) {
                setCompareSize(null);
              } else {
                const available = ['S', 'M', 'L', 'XL', 'XXL'].filter(x => x !== selectedSize);
                setCompareSize(available[0] as any);
              }
            }}
            className={`text-[10px] font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border ${
              compareSize 
                ? 'bg-gold-500/20 text-gold-300 border-gold-400/40 shadow-glow' 
                : 'bg-luxury-950/80 text-luxury-400 border-luxury-800 hover:border-luxury-710'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {compareSize ? '📴 لغو مقایسه همزمان' : '🔄 مقایسه دو سایز (Side-by-Side)'}
          </button>

          {focusedPart && (
            <button
              onClick={() => setFocusedPart(null)}
              className="text-[9px] bg-gold-400/10 hover:bg-gold-500/20 text-gold-300 border border-gold-400/20 px-2 py-1 rounded cursor-pointer transition-all"
            >
              🔄 ریست زوم مانکن
            </button>
          )}
          <span className="text-[10px] bg-gold-400/10 text-gold-300 border border-gold-400/20 px-2.5 py-1.5 rounded-xl font-mono font-bold">
            {gender === 'male' ? 'مدل زنده آقایان' : 'مدل زنده بانوان'}
          </span>
        </div>
      </div>

      {/* Selector of compare size if enabled */}
      {compareSize && (
        <div className="flex flex-wrap items-center gap-2 mb-4 p-2.5 bg-luxury-950/85 border border-luxury-850/70 rounded-2xl animate-fade-in text-right">
          <span className="text-[10.5px] text-gold-400 font-extrabold flex items-center gap-1 ml-2">
            <Layers className="w-3.5 h-3.5" />
            سایز ثانویه جهت مقایسه در کنار سایز اصلی را انتخاب فرمایید:
          </span>
          <div className="flex gap-1.5">
            {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
              <button
                key={sz}
                disabled={sz === selectedSize}
                onClick={() => setCompareSize(sz as any)}
                className={`w-9 h-8 text-xs font-mono font-black rounded-lg transition-all cursor-pointer ${
                  sz === selectedSize 
                    ? 'opacity-25 cursor-not-allowed text-luxury-600 bg-transparent'
                    : compareSize === sz
                    ? 'bg-gold-500/20 text-gold-300 border border-gold-400 shadow-lg'
                    : 'bg-luxury-900 text-luxury-400 border border-luxury-850 hover:bg-luxury-800'
                }`}
                title={sz === selectedSize ? 'این سایز هم‌اکنون به عنوان سایز پرو اصلی فعال است' : `مقایسه با سایز ${sz}`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        
        {/* SVG Mannequins Panel */}
        <div 
          onClick={() => { if (!focusedPart) setFocusedPart(null) }}
          className="lg:col-span-6 flex flex-col items-center justify-center bg-gradient-to-b from-[#070709] to-[#040405] border border-luxury-850/80 rounded-2.5xl p-4 relative min-h-[380px] overflow-hidden group/canvas cursor-crosshair"
          title="روی نواحی زرد رنگ شانه، سینه، کمر و باسن کلیک کنید تا قواره زوم و برجسته شود"
        >
          {/* Grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(228,195,126,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(228,195,126,0.015)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

          {/* Guidelines info */}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 text-[9px] text-[#9c9ca3] font-sans">
            <ZoomIn className="w-3 h-3 text-gold-450 animate-bounce" />
            <span>جهت زوم بر هر ناحیه بدن کلیک فرمایید</span>
          </div>

          <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 text-[9px] text-luxury-400">
            <span>کالیبر قامت شما: </span>
            <strong className="text-white font-mono">{measurements.height}cm</strong>
          </div>

          {/* DUAL OR SINGLE MANNEQUIN CONTAINER */}
          <div className="w-full flex">
            {/* 1. Main Mannequin */}
            {renderMannequinSVG(selectedSize, targetSizeRow, 'قواره اصلی', compareSize !== null)}

            {/* 2. Comparison Mannequin */}
            {compareSize && renderMannequinSVG(compareSize, compareSizeRow, 'قواره مقایسه', false)}
          </div>
        </div>

        {/* Dynamic focus, measurements and expert fit specifications */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
          
          {/* Fit Score Badge */}
          <div className="p-4 bg-gradient-to-l from-gold-500/10 to-transparent border border-gold-500/20 rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 text-right w-full">
                <h4 className="text-xs font-black text-white flex items-center gap-1.5 justify-end">
                  <span>بررسی انطباق دو قواره بر قامت بیومتریک شما</span>
                  <Sparkles className="w-3.5 h-3.5 text-gold-400 animate-pulse" />
                </h4>
                <p className="text-[10px] text-luxury-350 leading-relaxed text-justify mt-1">
                  تناسب دوخت و قواره تیشرت پنبه‌ای بر کالبد فیزیکی شما با ایستایی انتخابی <strong>{fitPreference === 'snug' ? 'جذب' : fitPreference === 'oversized' ? 'شل/آزاد' : 'معمولی'}</strong> به صورت زنده.
                </p>
                
                {compareSize && (
                  <div className="flex gap-4 mt-2 justify-end text-[10px] font-sans font-bold">
                    <span className="text-emerald-400">🟢 سبز: فیب طلایی</span>
                    <span className="text-amber-400">🟡 زرد: چسبیده</span>
                    <span className="text-rose-400">🔴 قرمز: فشار بالا</span>
                    <span className="text-purple-400">🟣 بنفش: اورسایز</span>
                  </div>
                )}
              </div>
              
              {!compareSize && (
                <div className="text-center shrink-0 border border-gold-500/35 bg-luxury-950 px-3 py-1.5 rounded-xl shadow-lg mr-3">
                  <span className="text-[9px] text-gold-450 block font-bold">شاخص فیتو</span>
                  <span className="text-xl font-black font-mono text-gold-400">{overallScore}%</span>
                </div>
              )}
            </div>
          </div>

          {/* DYNAMIC ZOOM PANEL (If part is clicked, show a highly detailed interactive microscope analysis) */}
          {activeDetails ? (
            <div className="bg-gradient-to-br from-[#111115] to-[#040406] border border-gold-500/25 p-4 rounded-2.5xl space-y-3.5 relative overflow-hidden animate-fade-in shadow-xl text-right">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold-450 to-transparent" />
              
              <div className="flex justify-between items-center border-b border-luxury-800/60 pb-2">
                <button
                  onClick={() => setFocusedPart(null)}
                  className="text-[10px] bg-luxury-800 hover:bg-luxury-710 text-white px-2.5 py-1 rounded-lg cursor-pointer transition-all"
                >
                  بستن زوم ✖
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-base">{activeDetails.icon}</span>
                  <h4 className="text-xs font-extrabold text-white">
                    جزئیات دقیق و زوم قواره الیاف: {activeDetails.name}
                  </h4>
                </div>
              </div>

              {/* Multi-Size Spec Show */}
              <div className="space-y-3">
                <div className="bg-luxury-950 px-3 py-2 rounded-xl border border-luxury-850 flex items-center justify-between text-xs font-bold">
                  <span className="text-gold-400 font-mono text-xs">{selectedSize} (اصلی)</span>
                  <div className="flex gap-4 font-mono">
                    <span className="text-luxury-350">اندازه شما: {activeDetails.user}cm</span>
                    <span className="text-gold-300">الگو: {activeDetails.garment || 'S'}cm</span>
                  </div>
                </div>

                <div className="p-3 bg-luxury-900/60 rounded-xl space-y-1.5 border border-luxury-850/50">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] text-luxury-300 leading-relaxed text-justify">
                      {activeDetails.fit.advice}
                    </span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded ${activeDetails.fit.bg} shrink-0 mr-3`}>
                      {activeDetails.fit.label}
                    </span>
                  </div>
                </div>

                {compareSize && activeDetails.compFit && (
                  <>
                    <div className="bg-luxury-950 px-3 py-2 rounded-xl border border-gold-500/15 flex items-center justify-between text-xs font-bold mt-2">
                      <span className="text-amber-300 font-mono text-xs">{compareSize} (مقایسه)</span>
                      <div className="flex gap-4 font-mono">
                        <span className="text-luxury-350">اندازه شما: {activeDetails.user}cm</span>
                        <span className="text-amber-400">الگو: {activeDetails.compGarment || 'S'}cm</span>
                      </div>
                    </div>

                    <div className="p-3 bg-luxury-905 rounded-xl space-y-1.5 border border-luxury-850/50">
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] text-luxury-300 leading-relaxed text-justify">
                          {activeDetails.compFit.advice}
                        </span>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded ${activeDetails.compFit.bg} shrink-0 mr-3`}>
                          {activeDetails.compFit.label}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="p-5 border border-dashed border-luxury-800 rounded-2.5xl text-center bg-[#060607]/30 py-8 space-y-2 select-none">
              <Crosshair className="w-8 h-8 text-gold-500/30 mx-auto animate-pulse" />
              <h5 className="text-xs font-black text-luxury-300">برای کاوش جزئیات و تفاوت سایزها روی بخش‌های مانکن کلیک کنید</h5>
              <p className="text-[10px] text-luxury-400 leading-relaxed max-w-[280px] mx-auto">
                با کلیک بر روی حلقه‌های سرشانه، سینه، کمر و باسن در مدل کناری، زوم روی هر دو سایز انجام گرفته و ضریب کشش الیاف برای هر دو گزینه در یک تصویر مقایسه می‌شود.
              </p>
            </div>
          )}

          {/* Quick specs lists on the body */}
          <div className="space-y-2">
            <span className="text-[10px] text-luxury-400 font-extrabold uppercase tracking-wide block text-right">سنجش مستقیم الگوها روی کالبد:</span>
            
            {[
              { id: 'shoulder', label: 'سرشانه اصلی', val: measurements.shoulder, blueprint: targetSizeRow?.shoulder, fit: shoulderFit, compBlueprint: compareSizeRow?.shoulder, compFit: compareSizeRow ? getFitStatus(measurements.shoulder, compareSizeRow?.shoulder) : null },
              { id: 'chest', label: 'دورتادور سینه', val: measurements.chest, blueprint: targetSizeRow?.chest, fit: chestFit, compBlueprint: compareSizeRow?.chest, compFit: compareSizeRow ? getFitStatus(measurements.chest, compareSizeRow?.chest) : null },
              { id: 'waist', label: 'دور کمر بدنه', val: measurements.waist, blueprint: targetSizeRow?.waist, fit: waistFit, compBlueprint: compareSizeRow?.waist, compFit: compareSizeRow ? getFitStatus(measurements.waist, compareSizeRow?.waist) : null },
              { id: 'hip', label: 'دور باسن کادر', val: measurements.hip, blueprint: targetSizeRow?.hip, fit: hipFit, compBlueprint: compareSizeRow?.hip, compFit: compareSizeRow ? getFitStatus(measurements.hip, compareSizeRow?.hip) : null },
            ].map(item => (
              <div 
                key={item.id}
                onClick={() => setFocusedPart(item.id as any)}
                onMouseEnter={() => setHoveredPart(item.id as any)}
                onMouseLeave={() => setHoveredPart(null)}
                className={`flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer text-xs border ${
                  focusedPart === item.id 
                    ? 'bg-gold-500/10 border-gold-450/45' 
                    : hoveredPart === item.id 
                    ? 'bg-luxury-950/90 border-luxury-710' 
                    : 'bg-luxury-950/40 border-luxury-850/60'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5 sm:mb-0">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.fit.color }} />
                  <span className="font-bold text-white text-right">{item.label} ({item.val}cm):</span>
                </div>
                
                <div className="flex items-center gap-3 justify-end">
                  {/* Size Standard */}
                  <div className="flex items-center gap-1.5 font-sans font-bold">
                    <span className="font-mono text-gold-300 text-[11px]">{selectedSize}:</span>
                    <span className="font-mono text-luxury-300">{item.blueprint || 'S'}cm</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-sans ${item.fit.bg}`}>
                      {item.fit.label}
                    </span>
                  </div>

                  {/* Compared Size */}
                  {compareSize && item.compFit && (
                    <div className="flex items-center gap-1.5 font-sans font-bold border-r border-luxury-800/80 pr-3">
                      <span className="font-mono text-amber-400 text-[11px]">{compareSize}:</span>
                      <span className="font-mono text-luxury-300">{item.compBlueprint || 'S'}cm</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-sans ${item.compFit.bg}`}>
                        {item.compFit.label}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

