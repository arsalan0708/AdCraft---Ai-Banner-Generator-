import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Image as ImageIcon, 
  Layout, 
  Download, 
  RefreshCw, 
  ExternalLink, 
  AlertCircle,
  Monitor,
  Smartphone,
  Maximize2,
  Settings2,
  ChevronRight,
  Key,
  Palette,
  Type as TypeIcon,
  Layers,
  Loader2
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { BANNER_SIZES, AdGenerationState, AdCopy, AdTemplateId, AdCustomization } from './types';
import { AD_TEMPLATES, FONTS } from './constants';
import { generateAdCopy, generateAdImage } from './services/gemini';

// Extend window for AI Studio API
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function App() {
  const [state, setState] = useState<AdGenerationState>({
    productDescription: '',
    productUrl: '',
    imageSize: '1K',
    aspectRatio: '16:9',
    imageSource: 'ai',
    stockSearchTerm: '',
    isGenerating: false,
    generatedImage: null,
    generatedCopy: null,
    error: null,
    selectedTemplate: 'minimal',
    customization: AD_TEMPLATES[0].defaults,
  });

  const [activeTab, setActiveTab] = useState<'content' | 'style'>('content');

  const handleTemplateChange = (templateId: AdTemplateId) => {
    const template = AD_TEMPLATES.find(t => t.id === templateId);
    if (template) {
      setState(prev => ({
        ...prev,
        selectedTemplate: templateId,
        customization: template.defaults,
      }));
    }
  };

  const handleCustomizationChange = (key: keyof AdCustomization, value: any) => {
    setState(prev => ({
      ...prev,
      customization: {
        ...prev.customization,
        [key]: value
      }
    }));
  };

  const handleGenerate = async () => {
    if (!state.productDescription) {
      setState(prev => ({ ...prev, error: 'Please enter a product description' }));
      return;
    }

    setState(prev => ({ ...prev, isGenerating: true, error: null }));

    try {
      const [copy, image] = await Promise.all([
        generateAdCopy(state.productDescription, state.productUrl),
        generateAdImage(state.productDescription, state.aspectRatio, state.imageSource, state.stockSearchTerm)
      ]);

      setState(prev => ({
        ...prev,
        generatedCopy: copy,
        generatedImage: image,
        isGenerating: false,
      }));
    } catch (err: any) {
      console.error(err);
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: err.message || 'Failed to generate ad assets. Please try again.'
      }));
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-[450px] border-r border-white/10 p-6 flex flex-col gap-6 bg-[#0a0a0a] z-10 overflow-y-auto max-h-screen">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight">AdCraft</h1>
            <p className="text-xs text-white/40 font-mono uppercase tracking-widest">AI Banner Engine</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex p-1 bg-white/5 rounded-xl border border-white/10">
          <button 
            onClick={() => setActiveTab('content')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'content' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white'}`}
          >
            <Layout className="w-3 h-3" /> Content
          </button>
          <button 
            onClick={() => setActiveTab('style')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'style' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white'}`}
          >
            <Palette className="w-3 h-3" /> Design
          </button>
        </div>

        {activeTab === 'content' ? (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-left-4 duration-300">
            <div className="space-y-4">
              <label className="text-xs font-mono text-white/40 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-3 h-3" /> Select Template
              </label>
              <div className="grid grid-cols-2 gap-3">
                {AD_TEMPLATES.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => handleTemplateChange(template.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${state.selectedTemplate === template.id ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-white/5 border-white/10 text-white/60 hover:border-white/20'}`}
                  >
                    <p className="text-xs font-bold">{template.name}</p>
                    <p className="text-[10px] opacity-50">{template.industry}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-white/40 uppercase tracking-wider flex items-center gap-2">
                <Settings2 className="w-3 h-3" /> Product Details
              </label>
              <textarea
                placeholder="Describe your product (e.g. 'Minimalist leather wallet with RFID protection')"
                className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors resize-none"
                value={state.productDescription}
                onChange={(e) => setState(prev => ({ ...prev, productDescription: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-white/40 uppercase tracking-wider flex items-center gap-2">
                <ExternalLink className="w-3 h-3" /> Product URL
              </label>
              <input
                type="text"
                placeholder="https://example.com/product"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                value={state.productUrl}
                onChange={(e) => setState(prev => ({ ...prev, productUrl: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-white/40 uppercase tracking-wider">Image Source</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none"
                  value={state.imageSource}
                  onChange={(e) => setState(prev => ({ ...prev, imageSource: e.target.value as any }))}
                >
                  <option value="ai">AI Generated</option>
                  <option value="stock">Stock Photo</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-white/40 uppercase tracking-wider">Aspect Ratio</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none"
                  value={state.aspectRatio}
                  onChange={(e) => setState(prev => ({ ...prev, aspectRatio: e.target.value }))}
                >
                  <option value="1:1">1:1 Square</option>
                  <option value="16:9">16:9 Wide</option>
                  <option value="4:3">4:3 Standard</option>
                  <option value="9:16">9:16 Vertical</option>
                </select>
              </div>
            </div>

            {state.imageSource === 'stock' && (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="text-xs font-mono text-white/40 uppercase tracking-wider flex items-center gap-2">
                  <Maximize2 className="w-3 h-3" /> Stock Search Term (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 'luxury watch', 'mountain landscape'"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                  value={state.stockSearchTerm}
                  onChange={(e) => setState(prev => ({ ...prev, stockSearchTerm: e.target.value }))}
                />
                <p className="text-[10px] text-white/20 italic">Leave empty to let AI choose the best keywords.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-white/40 uppercase tracking-wider">Primary Color</label>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-2">
                  <input 
                    type="color" 
                    className="w-8 h-8 rounded-lg bg-transparent border-none cursor-pointer"
                    value={state.customization.primaryColor}
                    onChange={(e) => handleCustomizationChange('primaryColor', e.target.value)}
                  />
                  <span className="text-xs font-mono uppercase">{state.customization.primaryColor}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-white/40 uppercase tracking-wider">Accent Color</label>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-2">
                  <input 
                    type="color" 
                    className="w-8 h-8 rounded-lg bg-transparent border-none cursor-pointer"
                    value={state.customization.accentColor}
                    onChange={(e) => handleCustomizationChange('accentColor', e.target.value)}
                  />
                  <span className="text-xs font-mono uppercase">{state.customization.accentColor}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-white/40 uppercase tracking-wider">Typography</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none"
                value={state.customization.fontFamily}
                onChange={(e) => handleCustomizationChange('fontFamily', e.target.value)}
              >
                {FONTS.map(font => (
                  <option key={font.name} value={font.value}>{font.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-white/40 uppercase tracking-wider">Image Placement</label>
              <div className="grid grid-cols-3 gap-2">
                {(['background', 'side', 'top'] as const).map(pos => (
                  <button
                    key={pos}
                    onClick={() => handleCustomizationChange('imagePlacement', pos)}
                    className={`py-2 text-[10px] font-bold rounded-lg border uppercase tracking-wider transition-all ${state.customization.imagePlacement === pos ? 'bg-white text-black border-white' : 'bg-white/5 border-white/10 text-white/40 hover:border-white/20'}`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-mono text-white/40 uppercase tracking-wider">Overlay Intensity</label>
                <span className="text-[10px] font-mono text-white/20">{Math.round(state.customization.overlayOpacity * 100)}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.1"
                className="w-full accent-emerald-500"
                value={state.customization.overlayOpacity}
                onChange={(e) => handleCustomizationChange('overlayOpacity', parseFloat(e.target.value))}
              />
            </div>
          </div>
        )}

        <div className="mt-auto space-y-4">
          <button
            onClick={handleGenerate}
            disabled={state.isGenerating}
            className="w-full py-4 bg-white text-black font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-emerald-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {state.isGenerating ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" />
                Generate Banners
              </>
            )}
          </button>

          {state.error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-red-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <p>{state.error}</p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-[#050505] p-6 lg:p-12 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h2 className="text-4xl font-display font-bold tracking-tight">Generated Assets</h2>
              <p className="text-white/40 mt-2">Preview your banners in all standard advertising formats.</p>
            </div>
            
            <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
              <button className="px-4 py-2 text-xs font-medium rounded-lg bg-white/10 text-white">All Sizes</button>
              <button className="px-4 py-2 text-xs font-medium rounded-lg text-white/40 hover:text-white transition-colors">Desktop</button>
              <button className="px-4 py-2 text-xs font-medium rounded-lg text-white/40 hover:text-white transition-colors">Mobile</button>
            </div>
          </div>

          {/* Banner Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {BANNER_SIZES.map((size) => (
                <BannerCard 
                  key={size.id} 
                  size={size} 
                  image={state.generatedImage} 
                  copy={state.generatedCopy}
                  isLoading={state.isGenerating}
                  customization={state.customization}
                />
              ))}
            </AnimatePresence>
          </div>

          {!state.generatedImage && !state.isGenerating && (
            <div className="h-[400px] rounded-3xl border-2 border-dashed border-white/5 flex flex-col items-center justify-center text-white/20 gap-4">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                <Layout className="w-8 h-8" />
              </div>
              <p className="font-mono text-sm uppercase tracking-widest">Waiting for generation...</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function BannerCard({ size, image, copy, isLoading, customization }: { 
  size: typeof BANNER_SIZES[0], 
  image: string | null, 
  copy: AdCopy | null,
  isLoading: boolean,
  customization: AdCustomization
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (containerRef.current) {
      const containerWidth = containerRef.current.offsetWidth - 48; // padding
      const containerHeight = 400; // fixed card height
      const scaleX = containerWidth / size.width;
      const scaleY = containerHeight / size.height;
      setScale(Math.min(scaleX, scaleY, 1));
    }
  }, [size.width, size.height]);

  const handleDownload = async () => {
    if (!bannerRef.current) return;
    
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(bannerRef.current, {
        quality: 1.0,
        pixelRatio: 2, // Higher quality
      });
      
      const link = document.createElement('a');
      link.download = `adcraft-${size.id}-${size.width}x${size.height}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to download banner:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const renderContent = () => {
    if (!image || !copy) return null;

    const isVertical = size.height > size.width;
    const isSmall = size.width < 200 || size.height < 100;

    const layoutStyles: React.CSSProperties = {
      width: size.width,
      height: size.height,
      backgroundColor: customization.primaryColor,
      fontFamily: customization.fontFamily,
      color: customization.textColor,
      display: 'flex',
      flexDirection: customization.imagePlacement === 'top' ? 'column' : (customization.imagePlacement === 'side' ? 'row' : 'column'),
      position: 'relative',
      overflow: 'hidden',
    };

    return (
      <div ref={bannerRef} style={layoutStyles} className="shadow-2xl">
        {/* Image Layer */}
        <div 
          style={{ 
            position: customization.imagePlacement === 'background' ? 'absolute' : 'relative',
            inset: customization.imagePlacement === 'background' ? 0 : 'auto',
            width: customization.imagePlacement === 'side' ? '40%' : '100%',
            height: customization.imagePlacement === 'top' ? '40%' : '100%',
            flexShrink: 0,
          }}
        >
          <img 
            src={image} 
            alt="Product" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          {customization.imagePlacement === 'background' && (
            <div 
              style={{ 
                position: 'absolute', 
                inset: 0, 
                backgroundColor: customization.primaryColor, 
                opacity: customization.overlayOpacity 
              }} 
            />
          )}
        </div>

        {/* Text Layer */}
        <div 
          style={{ 
            position: customization.imagePlacement === 'background' ? 'absolute' : 'relative',
            inset: customization.imagePlacement === 'background' ? 0 : 'auto',
            padding: isSmall ? '8px' : '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: isVertical ? 'flex-end' : 'center',
            flex: 1,
            zIndex: 1,
            background: customization.imagePlacement === 'background' ? `linear-gradient(to top, ${customization.primaryColor}cc, transparent)` : 'transparent'
          }}
        >
          <h4 
            style={{ 
              fontSize: Math.max(isSmall ? 10 : 12, size.width / 12),
              fontWeight: 700,
              lineHeight: 1.1,
              color: customization.textColor
            }}
          >
            {copy.headline}
          </h4>
          {!isSmall && (
            <p 
              style={{ 
                fontSize: Math.max(10, size.width / 22),
                marginTop: '4px',
                opacity: 0.8,
                color: customization.textColor
              }}
            >
              {copy.subheadline}
            </p>
          )}
          <div className="mt-auto pt-4">
            <span 
              style={{ 
                backgroundColor: customization.accentColor,
                color: customization.primaryColor,
                padding: isSmall ? '2px 8px' : '6px 16px',
                borderRadius: '9999px',
                fontSize: Math.max(isSmall ? 8 : 10, size.width / 28),
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}
            >
              {copy.cta}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="glass-panel flex flex-col overflow-hidden group"
    >
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
            {size.width > size.height ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
          </div>
          <div>
            <h3 className="text-sm font-bold">{size.name}</h3>
            <p className="text-[10px] text-white/40 font-mono">{size.width} × {size.height}</p>
          </div>
        </div>
        <button 
          onClick={handleDownload}
          disabled={!image || isDownloading}
          className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors disabled:opacity-20"
        >
          {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
        </button>
      </div>

      <div 
        ref={containerRef}
        className="flex-1 h-[400px] flex items-center justify-center bg-[#000] relative overflow-hidden p-6"
      >
        {isLoading ? (
          <div className="flex flex-col items-center gap-4">
            <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
            <p className="text-[10px] font-mono text-white/20 uppercase tracking-widest">Rendering...</p>
          </div>
        ) : image && copy ? (
          <div 
            style={{ 
              transform: `scale(${scale})`,
              transformOrigin: 'center'
            }}
          >
            {renderContent()}
          </div>
        ) : (
          <div className="text-white/5">
            <ImageIcon className="w-12 h-12" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
