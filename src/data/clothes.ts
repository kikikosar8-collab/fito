/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ClothingItem } from '../types';

export const DEFAULT_CLOTHES: ClothingItem[] = [
  {
    id: 'garment-1',
    name: 'تی‌شرت پنبه‌ای مشکی "Create The Process"',
    category: 'tshirt',
    price: '۴۹۰,۰۰۰ تومان',
    color: 'مشکی زغالی',
    description: 'تی‌شرت الیاف طبیعی پنبه درجه یک سنگ‌شور شده با چاپ مینی‌مال سفید "Create The Process". دارای تن‌خوری شیک، جذب بیومتریک و آستین‌های افتاده کژوال.',
    specs: 'جنس: %۱۰۰ پنبه ارگانیک شانه شده | چاپ: سیلک اسکرین حرارتی ضدپوسته‌پوسته | وزن: ۱۸۵ گرمی خنک',
    gender: 'unisex',
    image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=600',
    sizeChart: [
      { size: 'S', shoulder: 40, chest: 90, waist: 70, hip: 90, height: 160 },
      { size: 'M', shoulder: 42, chest: 96, waist: 76, hip: 96, height: 170 },
      { size: 'L', shoulder: 44, chest: 102, waist: 82, hip: 102, height: 178 },
      { size: 'XL', shoulder: 46, chest: 108, waist: 88, hip: 108, height: 185 },
      { size: 'XXL', shoulder: 48, chest: 114, waist: 94, hip: 114, height: 190 },
    ]
  },
  {
    id: 'garment-2',
    name: 'کت جین سنگ‌شور پاییزی',
    category: 'jacket',
    price: '۱,۸۹۰,۰۰۰ تومان',
    color: 'آبی جین زاپ‌دار',
    description: 'کت دنیم کلاسیک از پارچه ضخیم پنبه‌ای با زاپ‌های ظریف هنری. مناسب برای ست کردن لایه‌ای روی هودی‌ها و تیشرت‌های پرمیوم فیتو.',
    specs: 'جنس: دنیم ضخیم %۱۰۰ پنبه ترک | دکمه‌ها: استیل مشکی مات ضدزنگ | آستر جیب‌ها: کتان دورو',
    gender: 'unisex',
    image: 'https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?auto=format&fit=crop&q=80&w=600',
    sizeChart: [
      { size: 'S', shoulder: 42, chest: 96, waist: 74, hip: 92, height: 162 },
      { size: 'M', shoulder: 44, chest: 102, waist: 80, hip: 98, height: 172 },
      { size: 'L', shoulder: 46, chest: 108, waist: 86, hip: 104, height: 180 },
      { size: 'XL', shoulder: 48, chest: 114, waist: 92, hip: 110, height: 187 },
      { size: 'XXL', shoulder: 50, chest: 120, waist: 98, hip: 116, height: 192 },
    ]
  },
  {
    id: 'garment-3',
    name: 'پیراهن کوکتل ابریشمی یاقوتی',
    category: 'dress',
    price: '۲,۳۵۰,۰۰۰ تومان',
    color: 'کشمشی / یاقوتی براق',
    description: 'پیراهن لطیف و درخشان ساتن ابریشمی مجلسی با کلوش ملایم دور کمر و دامن چین‌دار. ایده‌آل‌ترین انتخاب بیومتریک بانوانی که خواهان ایستایی مجلل هستند.',
    specs: 'جنس: ابریشم طبیعی و ساتن نانو براق | زیپ: زیپ مخفی مخملی YKK ژاپن در پشت | قد دامن: ۱۲۰ سانتی‌متر کلوش',
    gender: 'female',
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=600',
    sizeChart: [
      { size: 'S', shoulder: 37, chest: 88, waist: 66, hip: 94, height: 158 },
      { size: 'M', shoulder: 39, chest: 93, waist: 72, hip: 99, height: 166 },
      { size: 'L', shoulder: 41, chest: 98, waist: 78, hip: 104, height: 174 },
      { size: 'XL', shoulder: 43, chest: 104, waist: 84, hip: 110, height: 181 },
      { size: 'XXL', shoulder: 45, chest: 110, waist: 90, hip: 116, height: 186 },
    ]
  }
];

export const PRESET_MODELS = [
  {
    id: 'model-male-1',
    name: 'آرش (مدل مردانه اسلیم‌فیت)',
    gender: 'male',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=600',
    measurements: {
      shoulder: 45,
      chest: 101,
      waist: 86,
      hip: 100,
      height: 176,
      gender: 'male'
    }
  },
  {
    id: 'model-female-1',
    name: 'سارا (مدل زنانه کژوال)',
    gender: 'female',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600',
    measurements: {
      shoulder: 39,
      chest: 93,
      waist: 73,
      hip: 97,
      height: 166,
      gender: 'female'
    }
  }
];
