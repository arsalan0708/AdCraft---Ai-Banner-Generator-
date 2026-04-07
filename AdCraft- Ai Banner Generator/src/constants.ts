import { AdTemplate } from "./types";

export const AD_TEMPLATES: AdTemplate[] = [
  {
    id: 'minimal',
    name: 'Clean Minimal',
    industry: 'Lifestyle / Fashion',
    defaults: {
      primaryColor: '#ffffff',
      accentColor: '#10b981',
      textColor: '#000000',
      fontFamily: 'Inter',
      imagePlacement: 'background',
      overlayOpacity: 0.2,
    }
  },
  {
    id: 'bold',
    name: 'Bold Impact',
    industry: 'Retail / E-commerce',
    defaults: {
      primaryColor: '#ef4444',
      accentColor: '#ffffff',
      textColor: '#ffffff',
      fontFamily: 'Space Grotesk',
      imagePlacement: 'side',
      overlayOpacity: 0.4,
    }
  },
  {
    id: 'luxury',
    name: 'Elegant Luxury',
    industry: 'Premium / Jewelry',
    defaults: {
      primaryColor: '#1a1a1a',
      accentColor: '#d4af37',
      textColor: '#ffffff',
      fontFamily: 'serif',
      imagePlacement: 'background',
      overlayOpacity: 0.6,
    }
  },
  {
    id: 'tech',
    name: 'Modern Tech',
    industry: 'Software / Gadgets',
    defaults: {
      primaryColor: '#0f172a',
      accentColor: '#38bdf8',
      textColor: '#f8fafc',
      fontFamily: 'JetBrains Mono',
      imagePlacement: 'background',
      overlayOpacity: 0.5,
    }
  },
  {
    id: 'organic',
    name: 'Warm Organic',
    industry: 'Food / Wellness',
    defaults: {
      primaryColor: '#fefce8',
      accentColor: '#65a30d',
      textColor: '#365314',
      fontFamily: 'Inter',
      imagePlacement: 'top',
      overlayOpacity: 0.1,
    }
  }
];

export const FONTS = [
  { name: 'Inter', value: 'Inter, sans-serif' },
  { name: 'Space Grotesk', value: '"Space Grotesk", sans-serif' },
  { name: 'JetBrains Mono', value: '"JetBrains Mono", monospace' },
  { name: 'Serif', value: 'serif' },
];
