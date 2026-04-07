export interface BannerSize {
  id: string;
  name: string;
  width: number;
  height: number;
}

export const BANNER_SIZES: BannerSize[] = [
  { id: 'leaderboard', name: 'Leaderboard', width: 728, height: 90 },
  { id: 'med_rect', name: 'Medium Rectangle', width: 300, height: 250 },
  { id: 'large_rect', name: 'Large Rectangle', width: 336, height: 280 },
  { id: 'half_page', name: 'Half Page', width: 300, height: 600 },
  { id: 'wide_skyscraper', name: 'Wide Skyscraper', width: 160, height: 600 },
  { id: 'mobile_leaderboard', name: 'Mobile Leaderboard', width: 320, height: 50 },
];

export interface AdCopy {
  headline: string;
  subheadline: string;
  cta: string;
}

export type AdTemplateId = 'minimal' | 'bold' | 'luxury' | 'tech' | 'organic';

export interface AdCustomization {
  primaryColor: string;
  accentColor: string;
  textColor: string;
  fontFamily: string;
  imagePlacement: 'background' | 'side' | 'top';
  overlayOpacity: number;
}

export interface AdTemplate {
  id: AdTemplateId;
  name: string;
  industry: string;
  defaults: AdCustomization;
}

export interface AdGenerationState {
  productDescription: string;
  productUrl: string;
  imageSize: '1K' | '2K' | '4K';
  aspectRatio: string;
  imageSource: 'ai' | 'stock';
  stockSearchTerm: string;
  isGenerating: boolean;
  generatedImage: string | null;
  generatedCopy: AdCopy | null;
  error: string | null;
  selectedTemplate: AdTemplateId;
  customization: AdCustomization;
}
