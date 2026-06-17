/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ClothingCategory = 'shirt' | 'tshirt' | 'dress' | 'jacket' | 'pants' | 'suit';

export interface SizeSpec {
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  shoulder: number; // width in cm
  chest: number;    // chest in cm
  waist: number;    // waist in cm
  hip: number;      // hip in cm
  height: number;   // recommended person height range (e.g. min 160, max 170)
}

export interface ClothingItem {
  id: string;
  name: string;
  category: ClothingCategory;
  image: string;      // URL or base64
  description: string;
  specs: string;     // material, details
  gender: 'male' | 'female' | 'unisex';
  price: string;
  sizeChart: SizeSpec[];
  color?: string;     // custom color defined by the user
}

export interface UserMeasurements {
  shoulder: number; // cm
  chest: number;    // cm
  waist: number;    // cm
  hip: number;      // cm
  height: number;   // cm
  gender: 'male' | 'female';
}

export interface FitAnalysis {
  overallScore: number; // 0-100 rating of the fit
  recommendedSize: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  shoulderFit: string;  // Farsi descriptive fit text (e.g., "تنگ"، "کمی گشاد"، "کاملاً اندازه")
  chestFit: string;
  waistFit: string;
  hipFit: string;
  heightFit: string;
  stylistAdvice: string; // Persian rich design and sizing advice
  suitabilityText: string; // analysis of how the material and style fits their body type
}

export interface TryOnResult {
  garmentId: string;
  selectedSize: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  measurements: UserMeasurements;
  analysis: FitAnalysis;
  simulatedImageUrl?: string; // AI generated model image wearing this garment
}
