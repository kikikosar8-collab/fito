/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Plus, Sparkles, FolderClosed, Info } from 'lucide-react';
import { ClothingItem, ClothingCategory } from '../types';

interface AddGarmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: ClothingItem) => void;
}

export const AddGarmentModal: React.FC<AddGarmentModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ClothingCategory>('shirt');
  const [image, setImage] = useState('');
  const [color, setColor] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [description, setDescription] = useState('');
  const [specs, setSpecs] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'unisex'>('unisex');
  const [price, setPrice] = useState('');

  // Default size charts that user can tweak if they want, but initialized cleanly
  const [sizes, setSizes] = useState({
    S: { shoulder: 40, chest: 90, waist: 70, hip: 90, height: 160 },
    M: { shoulder: 42, chest: 96, waist: 76, hip: 96, height: 170 },
    L: { shoulder: 44, chest: 102, waist: 82, hip: 102, height: 178 },
    XL: { shoulder: 46, chest: 108, waist: 88, hip: 108, height: 185 },
    XXL: { shoulder: 48, chest: 114, waist: 94, hip: 114, height: 190 },
  });

  if (!isOpen) return null;

  const handleSizeChange = (size: 'S' | 'M' | 'L' | 'XL' | 'XXL', field: string, value: number) => {
    setSizes((prev) => ({
      ...prev,
      [size]: {
        ...prev[size],
        [field]: value,
      },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) {
      alert('لطفاً نام لباس و قیمت آن را وارد نمایید.');
      return;
    }

    if (!image) {
      alert('لطفاً یک تصویر برای لباس انتخاب یا از گالری آپلود کنید.');
      return;
    }

    const newItem: ClothingItem = {
      id: `garment-custom-${Date.now()}`,
      name,
      category,
      image,
      description: description || 'لباس سفارشی جدید با کیفیت متمایز و متریال درجه یک.',
      specs: specs || `رنگ: ${color || 'نامشخص'} | جنس: پنبه مرغوب ترک | سبک: کژوال | دوخت ممتاز ایران`,
      gender,
      color: color.trim() || undefined,
      price: price.includes('تومان') ? price : `${price} تومان`,
      sizeChart: Object.entries(sizes).map(([sz, spec]) => ({
        size: sz as any,
        shoulder: (spec as any).shoulder,
        chest: (spec as any).chest,
        waist: (spec as any).waist,
        hip: (spec as any).hip,
        height: (spec as any).height,
      })),
    };

    onAdd(newItem);
    onClose();
    // Reset form
    setName('');
    setImage('');
    setColor('');
    setDescription('');
    setSpecs('');
    setPrice('');
  };

  return (
    <div className="fixed inset-0 bg-[#000000]/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-luxury-900 rounded-2.5xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border border-luxury-800/80" id="add-garment-modal-container">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-gold-600 to-gold-400 text-[#0c0c0c] flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#0c0c0c]" />
            <span className="font-black text-base md:text-lg leading-tight">افزودن لباس اختصاصی جدید به کاتالوگ</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#0c0c0c]/10 hover:bg-[#0c0c0c]/20 text-[#0c0c0c] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div className="space-y-1.5 flex flex-col">
              <label className="text-xs font-semibold text-luxury-300 block">نام لباس *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: بارانی کمردار بژ پاییزی"
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-luxury-800 outline-none focus:border-gold-400 bg-luxury-950 focus:bg-luxury-950 text-white transition-all pointer-events-auto"
              />
            </div>

            {/* Price */}
            <div className="space-y-1.5 flex flex-col">
              <label className="text-xs font-semibold text-luxury-300 block">قیمت محصول (تومان) *</label>
              <input
                type="text"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="مثال: ۱,۲۹۰,۰۰۰"
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-luxury-800 outline-none focus:border-gold-400 bg-luxury-950 focus:bg-luxury-950 text-white transition-all pointer-events-auto"
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5 flex flex-col">
              <label className="text-xs font-semibold text-luxury-300 block">دسته‌بندی لباس</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ClothingCategory)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-luxury-800 outline-none focus:border-gold-400 bg-luxury-950 text-white focus:bg-luxury-950 transition-all cursor-pointer pointer-events-auto"
              >
                <option value="shirt" className="bg-luxury-950 text-white">پیراهن / شومیز</option>
                <option value="tshirt" className="bg-luxury-950 text-white">تی‌شرت / پولو</option>
                <option value="dress" className="bg-luxury-950 text-white">پیراهن زنانه / مجلسی</option>
                <option value="jacket" className="bg-luxury-950 text-white">کت / کاپشن / کت جین</option>
                <option value="pants" className="bg-luxury-950 text-white">شلوار</option>
                <option value="suit" className="bg-luxury-950 text-white">کت و شلوار رسمی</option>
              </select>
            </div>

            {/* Color */}
            <div className="space-y-1.5 flex flex-col">
              <label className="text-xs font-semibold text-luxury-300 block">رنگ لباس *</label>
              <input
                type="text"
                required
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="مثال: مشکی مخملی، طلایی لمه، بژ"
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-luxury-800 outline-none focus:border-gold-400 bg-luxury-950 focus:bg-luxury-950 text-white transition-all pointer-events-auto"
              />
            </div>

            {/* Gender Selection */}
            <div className="space-y-1.5 md:col-span-2 flex flex-col">
              <label className="text-xs font-semibold text-luxury-300 block">مخاطب هدف</label>
              <div className="grid grid-cols-3 gap-2">
                {(['unisex', 'male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 text-xs rounded-xl border font-bold transition-all cursor-pointer pointer-events-auto ${
                      gender === g
                        ? 'border-gold-500 bg-gold-400/10 text-gold-300'
                        : 'border-luxury-800 hover:border-luxury-700 text-luxury-400 bg-luxury-950'
                    }`}
                  >
                    {g === 'unisex' ? 'مشترک' : g === 'male' ? 'آقایان' : 'بانوان'}
                  </button>
                ))}
              </div>
            </div>

            {/* Image Upload Area */}
            <div className="space-y-1.5 md:col-span-2 flex flex-col">
              <label className="text-xs font-semibold text-luxury-300 block font-bold text-gold-400">تصویر لباس (آپلود مستقیم از گالری دستگاه * بدون نیاز به آدرس اینترنتی)</label>
              
              <input
                type="file"
                id="garment-image-file-input"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      if (typeof reader.result === 'string') {
                        setImage(reader.result);
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="hidden"
              />

              {image ? (
                <div className="relative border border-gold-500/30 bg-luxury-950 rounded-2xl p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={image} 
                      alt="Garment Preview" 
                      className="w-16 h-16 rounded-xl object-cover border border-luxury-800" 
                    />
                    <div>
                      <span className="text-xs text-gold-400 font-bold block">تصویر آماده بارگذاری است</span>
                      <span className="text-[10px] text-luxury-400 block mt-0.5">در ابعاد بهینه ثبت خواهد شد.</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setImage('')}
                    className="text-xs bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 py-2 px-3.5 rounded-xl border border-rose-500/20 transition-all font-bold cursor-pointer pointer-events-auto"
                  >
                    حذف و آپلود مجدد
                  </button>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file && file.type.startsWith('image/')) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        if (typeof reader.result === 'string') {
                          setImage(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  onClick={() => document.getElementById('garment-image-file-input')?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 pointer-events-auto ${
                    dragActive
                      ? 'border-gold-400 bg-gold-400/5 scale-[0.99]'
                      : 'border-luxury-800 hover:border-gold-500/50 hover:bg-luxury-950/40 bg-luxury-950'
                  }`}
                >
                  <FolderClosed className="w-8 h-8 text-gold-500/80 mb-1" />
                  <span className="text-xs font-bold text-white">برای انتخاب عکس لباس، اینجا کلیک کنید یا عکس را بکشید و رها کنید</span>
                  <p className="text-[10px] text-luxury-400">عکس لباس را از گالری سیستم خود به سادگی وارد نمایید</p>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-1.5 md:col-span-2 flex flex-col">
              <label className="text-xs font-semibold text-luxury-300 block">معرفی و توضیحات لباس</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="ظرافت دوخت، ایستایی پارچه و جزئیات تکمیلی محصول..."
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-luxury-800 outline-none focus:border-gold-400 bg-luxury-950 focus:bg-luxury-950 text-white transition-all pointer-events-auto"
              />
            </div>

            {/* Specs */}
            <div className="space-y-1.5 md:col-span-2 flex flex-col">
              <label className="text-xs font-semibold text-luxury-300 block">مشخصات فنی و فیزیکی</label>
              <input
                type="text"
                value={specs}
                onChange={(e) => setSpecs(e.target.value)}
                placeholder="جنس: کتان کرپ | تعداد دکمه: ۶ عدد | نحوه شستشو: دستی با آب سرد"
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-luxury-800 outline-none focus:border-gold-400 bg-luxury-950 focus:bg-luxury-950 text-white transition-all pointer-events-auto"
              />
            </div>
          </div>

          {/* Size Chart Definitions */}
          <div className="border-t border-luxury-800 pt-6 space-y-4">
            <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
              <FolderClosed className="w-4.5 h-4.5 text-gold-400" />
              تعریف ابعاد دقیق سایزبندی لباس (واحد: سانتی‌متر)
            </h4>
            <p className="text-[11px] text-luxury-400 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-gold-400/80" />
              این اندازه‌ها با ابعاد بدن مشتری سنجش شده و دقت هوش مصنوعی را برای پیشنهاد فیت ایده‌آل تعیین می‌کنند.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-luxury-800 text-xs min-w-[500px]">
                <thead>
                  <tr className="bg-luxury-950">
                    <th className="border border-luxury-800 p-2.5 text-right text-gold-300 font-bold">سایز</th>
                    <th className="border border-luxury-800 p-2.5 text-right text-gold-300 font-bold">شانه (cm)</th>
                    <th className="border border-luxury-800 p-2.5 text-right text-gold-300 font-bold">دور سینه (cm)</th>
                    <th className="border border-luxury-800 p-2.5 text-right text-gold-300 font-bold">دور کمر (cm)</th>
                    <th className="border border-luxury-800 p-2.5 text-right text-gold-300 font-bold">دور باسن (cm)</th>
                    <th className="border border-luxury-800 p-2.5 text-right text-gold-300 font-bold">قد پیشنهادی (cm)</th>
                  </tr>
                </thead>
                <tbody>
                  {(['S', 'M', 'L', 'XL', 'XXL'] as const).map((sz) => (
                    <tr key={sz} className="hover:bg-luxury-850/45">
                      <td className="border border-luxury-800 p-2 font-bold text-white text-center">{sz}</td>
                      <td className="border border-luxury-800 p-2">
                        <input
                          type="number"
                          value={sizes[sz].shoulder}
                          onChange={(e) => handleSizeChange(sz, 'shoulder', Number(e.target.value))}
                          className="w-full p-1 bg-luxury-950 border border-luxury-800 rounded text-center font-mono outline-none text-white focus:border-gold-400"
                        />
                      </td>
                      <td className="border border-luxury-800 p-2">
                        <input
                          type="number"
                          value={sizes[sz].chest}
                          onChange={(e) => handleSizeChange(sz, 'chest', Number(e.target.value))}
                          className="w-full p-1 bg-luxury-950 border border-luxury-800 rounded text-center font-mono outline-none text-white focus:border-gold-400"
                        />
                      </td>
                      <td className="border border-luxury-800 p-2">
                        <input
                          type="number"
                          value={sizes[sz].waist}
                          onChange={(e) => handleSizeChange(sz, 'waist', Number(e.target.value))}
                          className="w-full p-1 bg-luxury-950 border border-luxury-800 rounded text-center font-mono outline-none text-white focus:border-gold-400"
                        />
                      </td>
                      <td className="border border-luxury-800 p-2">
                        <input
                          type="number"
                          value={sizes[sz].hip}
                          onChange={(e) => handleSizeChange(sz, 'hip', Number(e.target.value))}
                          className="w-full p-1 bg-luxury-950 border border-luxury-800 rounded text-center font-mono outline-none text-white focus:border-gold-400"
                        />
                      </td>
                      <td className="border border-luxury-800 p-2">
                        <input
                          type="number"
                          value={sizes[sz].height}
                          onChange={(e) => handleSizeChange(sz, 'height', Number(e.target.value))}
                          className="w-full p-1 bg-luxury-950 border border-luxury-800 rounded text-center font-mono outline-none text-white focus:border-gold-400"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3 border-t border-luxury-800/80 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-luxury-800 hover:bg-luxury-850 text-luxury-300 transition-colors text-sm font-semibold"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-gold-600 to-gold-400 text-[#0c0c0c] font-black flex items-center gap-1.5 transition-all text-sm shadow-md hover:from-gold-500 hover:to-gold-300 active:scale-95"
            >
              <Plus className="w-4 h-4 text-slate-950" />
              <span>ثبت لباس جدید</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
