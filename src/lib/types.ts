export type Lang = 'ru' | 'ka' | 'en';

export type LocalizedText = Record<Lang, string>;

export type PriceCategory =
  | 'diagnostics'
  | 'maintenance'
  | 'engine'
  | 'suspension'
  | 'transmission'
  | 'brakes'
  | 'electric'
  | 'body_interior';

export type PriceType = 'fixed' | 'from' | 'range' | 'per_hour' | 'negotiable';

export interface SitePublicReview {
  id: string;
  platform: 'yandex' | 'google' | 'nps';
  authorName: string;
  avatarUrl?: string | null;
  rating: number;
  text: string;
  dateLabel?: string;
}

export interface SiteReputation {
  yandex: {
    rating: number;
    totalReviews: number;
    totalRatings?: number | null;
    reviewUrl?: string | null;
  };
  google: {
    rating: number;
    totalReviews: number;
    reviewUrl?: string | null;
  };
  combinedRating: number;
  combinedReviews: number;
  reviews: SitePublicReview[];
  updatedAt?: string;
}

export interface SiteVacancyBlock {
  type: 'heading' | 'paragraph' | 'list';
  text?: string;
  items?: string[];
}

export interface SiteVacancy {
  id: number;
  slug: string;
  title: string;
  department: string;
  salary: string | null;
  schedule: string | null;
  location: string;
  summary: string;
  blocks: SiteVacancyBlock[];
  updatedAt: string;
}

export interface SiteVacanciesPayload {
  enabled: boolean;
  hrPhone: string;
  hrWhatsappNumber: string;
  hrTelegram: string;
  items: SiteVacancy[];
}

export interface SiteSettings {
  hourlyRateGel: number;
  phone: string;
  whatsappNumber: string;
  address: string;
  partsSiteUrl: string;
  mapsUrl?: string;
  reputation?: SiteReputation | null;
  vacancies?: SiteVacanciesPayload | null;
  workingHours: {
    timezone: string;
    days: number[];
    open: string;
    close: string;
    label: LocalizedText;
  };
  stats: {
    repairsCount: number;
    liftsCount: number;
    warrantyMonths: number;
    cashbackMaxPercent: number;
  };
  portal?: {
    enabled: boolean;
    path?: string;
    publicUrl?: string;
  };
  booking?: {
    slotStepMinutes?: number;
    defaultDurationMinutes?: number;
    minLeadMinutes?: number;
    quickServiceIds?: string[];
  };
}

export interface PriceItem {
  id: string;
  category: PriceCategory;
  name: LocalizedText;
  priceMin: number;
  priceMax: number;
  priceType: PriceType;
  durationMinutes: number;
  isPopular: boolean;
  inCalculator: boolean;
}

export interface PriceCatalog {
  updatedAt: string;
  currency: 'GEL';
  items: PriceItem[];
}

export interface SymptomItem {
  id: string;
  label: LocalizedText;
  causes: LocalizedText[];
  recommendedDiagnostic: LocalizedText;
  priceIds: string[];
  serviceSlug: string;
}

export interface BrandItem {
  slug: string;
  name: string;
  region: 'japan' | 'germany' | 'korea' | 'usa' | 'europe';
  popularModels: string[];
}

export interface ServiceCluster {
  id: PriceCategory;
  icon: string;
  title: LocalizedText;
  description: LocalizedText;
  examples: LocalizedText;
}

export interface CaseStudy {
  id: string;
  car: string;
  problem: LocalizedText;
  solution: LocalizedText;
  priceGel: number;
  duration: LocalizedText;
}

export interface ReviewItem {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  text: LocalizedText;
}
