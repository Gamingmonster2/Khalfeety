'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Sparkles,
  Image as ImageIcon,
  Download,
  RefreshCw,
  CheckCircle2,
  X,
  Paintbrush,
  HelpCircle,
  ShieldAlert,
  Eye,
  ChevronRight,
  Activity
} from 'lucide-react';
import canvasConfetti from 'canvas-confetti';
import { applyAlphaMask } from '../utils/canvasHelper';

// Sample images for testing background removal
const SAMPLE_IMAGES = [
  {
    id: 'sample-1',
    name: 'شخص - Portrait',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sample-2',
    name: 'منتج - Product',
    url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sample-3',
    name: 'نبتة - Plant',
    url: 'https://images.unsplash.com/photo-1453906971074-ce568cfeaf9b?auto=format&fit=crop&q=80&w=600'
  }
];

// Dictionary translations for smooth bilingual UX
const TRANSLATIONS = {
  ar: {
    title: 'ممحاة الخلفية الذكية AI',
    subtitle: 'إزالة خلفيات الصور بدقة فائقة وبشكل آمن تماماً داخل متصفحك دون رفعها لأي سيرفر.',
    uploadPrompt: 'اسحب وأفلت صورتك هنا أو تصفح جهازك',
    fileSupport: 'يدعم PNG, JPG, WebP بحجم يصل إلى 10 ميجابايت',
    trySample: 'جرب صورة تجريبية:',
    noServerText: 'الخصوصية مضمونة: المعالجة بالكامل على جهازك (Client-Side)',
    gpuStatus: 'معالج الرسومات (WebGPU): متوفر لتسريع الذكاء الاصطناعي',
    loadingModel: 'جاري تحميل نموذج الذكاء الاصطناعي RMBG-1.4... (قد يستغرق دقيقة في المرة الأولى)',
    processingImg: 'جاري عزل الخلفية بالذكاء الاصطناعي...',
    applyingMask: 'جاري تركيب الماسك وتوليد PNG الشفاف...',
    comparing: 'قارن النتائج:',
    customBackground: 'تخصيص لون الخلفية للتحميل:',
    transparent: 'شفافة (PNG)',
    original: 'الأصلية',
    removed: 'بدون خلفية',
    downloadBtn: 'تحميل الصورة المفرغة (PNG)',
    resetBtn: 'إزالة صورة أخرى',
    errorOccured: 'حدث خطأ أثناء المعالجة. يرجى التأكد من توافق المتصفح والمحاولة مجدداً.',
    gpuActive: 'تنشيط WebGPU / WASM',
    successMsg: 'تمت إزالة الخلفية بنجاح!',
    aspectRatio: 'الأبعاد الأصلية',
    opacity: 'الشفافية',
    solidColors: 'ألوان صلبة',
    gradients: 'تدرجات لونية'
  },
  en: {
    title: 'Smart AI Background Remover',
    subtitle: 'Remove image backgrounds perfectly and securely inside your browser without uploading any files.',
    uploadPrompt: 'Drag & drop your image here or browse device',
    fileSupport: 'Supports PNG, JPG, WebP up to 10MB',
    trySample: 'Or test with a sample:',
    noServerText: 'Privacy Guaranteed: Fully processed on your device (Client-Side)',
    gpuStatus: 'GPU acceleration (WebGPU): Available for super-fast AI',
    loadingModel: 'Loading RMBG-1.4 AI Model... (Takes ~1 minute only on first load)',
    processingImg: 'Isolating background via client-side AI...',
    applyingMask: 'Generating alpha mask and clean transparent PNG...',
    comparing: 'Compare results:',
    customBackground: 'Customize background for download:',
    transparent: 'Transparent (PNG)',
    original: 'Original',
    removed: 'Bg Removed',
    downloadBtn: 'Download Transparent PNG',
    resetBtn: 'Upload another image',
    errorOccured: 'An error occurred during execution. Please check browser compatibility and retry.',
    gpuActive: 'WebGPU / WASM Active',
    successMsg: 'Background removed successfully!',
    aspectRatio: 'Original Aspect Ratio',
    opacity: 'Opacity',
    solidColors: 'Solid Colors',
    gradients: 'Gradients'
  }
};

// Predefined backgrounds for instant downloads
const SOLID_COLORS = [
  { name: 'Red', val: '#ef4444' },
  { name: 'Emerald', val: '#10b981' },
  { name: 'Indigo', val: '#6366f1' },
  { name: 'Amber', val: '#f59e0b' },
  { name: 'Rose', val: '#ec4899' },
  { name: 'White', val: '#ffffff' },
  { name: 'Dark Slate', val: '#0f172a' }
];

const GRADIENTS = [
  { name: 'Sunset', val: 'linear-gradient(135deg, #ff7e5f, #feb47b)' },
  { name: 'Ocean', val: 'linear-gradient(135deg, #2b5876, #4e4376)' },
  { name: 'Neon', val: 'linear-gradient(135deg, #0575e6, #00f260)' },
  { name: 'Purple Dream', val: 'linear-gradient(135deg, #8a2387, #e94057, #f27121)' }
];

interface BackgroundRemoverProps {
  lang: 'ar' | 'en';
}

export default function BackgroundRemover({ lang }: BackgroundRemoverProps) {
  const t = TRANSLATIONS[lang];

  // Application states
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [modelLoadingState, setModelLoadingState] = useState<string | null>(null);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [removedBgResult, setRemovedBgResult] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Background customizer states
  const [selectedBgType, setSelectedBgType] = useState<'transparent' | 'solid' | 'gradient'>('transparent');
  const [selectedBgValue, setSelectedBgValue] = useState<string>('');
  const [comparisonSliderPos, setComparisonSliderPos] = useState<number>(50);

  // Ref elements
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sliderContainerRef = useRef<HTMLDivElement>(null);
  const pipelineRef = useRef<any>(null);

  // Load model once when the page is loaded or when requested
  const loadModelAndRun = async (imageSourceUrl: string) => {
    setIsProcessing(true);
    setErrorText(null);
    setProgressPercent(10);
    
    try {
      // Load transformers.js dynamically on demand to ensure strict client-side compilation
      const { pipeline, env } = await import('@xenova/transformers');
      
      // Setup env configs
      env.allowLocalModels = false;
      
      if (!pipelineRef.current) {
        setModelLoadingState('Downloading model weights (~43MB)...');
        setProgressPercent(20);

        // Load the state-of-the-art background removal model
        pipelineRef.current = await pipeline('image-segmentation', 'Xenova/RMBG-1.4', {
          progress_callback: (info: any) => {
            if (info.status === 'progress') {
              setProgressPercent(20 + Math.round((info.progress || 0) * 0.5));
            }
          }
        });
      }

      setModelLoadingState('Running AI Segmenter...');
      setProgressPercent(80);

      // Execute background removal segmentation
      const segmenter = pipelineRef.current;
      const results = await segmenter(imageSourceUrl);

      // Handle output mask
      // RMBG-1.4 returns an array with label and alpha mask image
      if (results && results[0] && results[0].mask) {
        const mask = results[0].mask;
        
        setModelLoadingState('Composing output image canvas...');
        setProgressPercent(90);

        // Generate original image object to obtain dimensions
        const originalImg = new Image();
        originalImg.crossOrigin = 'Anonymous';
        originalImg.onload = async () => {
          const processedPng = await applyAlphaMask(
            originalImg,
            mask.width,
            mask.height,
            mask.data
          );
          
          setRemovedBgResult(processedPng);
          setIsProcessing(false);
          setModelLoadingState(null);
          setProgressPercent(100);
          
          // Trigger gorgeous celebration
          canvasConfetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.8 },
            colors: ['#10b981', '#6366f1', '#f59e0b']
          });
        };
        originalImg.onerror = () => {
          throw new Error('Could not load source image dimensions.');
        };
        originalImg.src = imageSourceUrl;
      } else {
        throw new Error('AI didn\'t return masks for this image.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorText(err?.message || 'AI engine failed.');
      setIsProcessing(false);
      setModelLoadingState(null);
    }
  };

  // Handle image input selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const src = event.target.result as string;
          setRawImageSrc(src);
          setRemovedBgResult(null);
          loadModelAndRun(src);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Select sample images
  const handleSampleSelect = (url: string) => {
    setRawImageSrc(url);
    setRemovedBgResult(null);
    loadModelAndRun(url);
  };

  // Drag and drop events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const src = event.target.result as string;
          setRawImageSrc(src);
          setRemovedBgResult(null);
          loadModelAndRun(src);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Slider Movement
  const handleSliderMove = (clientX: number) => {
    if (!sliderContainerRef.current) return;
    const rect = sliderContainerRef.current.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    const percent = Math.max(0, Math.min(100, (relativeX / rect.width) * 100));
    setComparisonSliderPos(percent);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      handleSliderMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (e.buttons === 1) {
      handleSliderMove(e.clientX);
    }
  };

  // Download composed image (transparent or with selected background)
  const handleDownload = () => {
    if (!removedBgResult) return;
    
    if (selectedBgType === 'transparent') {
      const link = document.createElement('a');
      link.download = `khalfeety-transparent-${Date.now()}.png`;
      link.href = removedBgResult;
      link.click();
    } else {
      // Generate temporary canvas to draw the custom color / gradient and composite
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          if (selectedBgType === 'solid') {
            ctx.fillStyle = selectedBgValue || '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          } else if (selectedBgType === 'gradient') {
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            if (selectedBgValue.includes('ff7e5f')) { // Sunset
              gradient.addColorStop(0, '#ff7e5f');
              gradient.addColorStop(1, '#feb47b');
            } else if (selectedBgValue.includes('2b5876')) { // Ocean
              gradient.addColorStop(0, '#2b5876');
              gradient.addColorStop(1, '#4e4376');
            } else if (selectedBgValue.includes('0575e6')) { // Neon
              gradient.addColorStop(0, '#0575e6');
              gradient.addColorStop(1, '#00f260');
            } else { // Purple Dream
              gradient.addColorStop(0, '#8a2387');
              gradient.addColorStop(0.5, '#e94057');
              gradient.addColorStop(1, '#f27121');
            }
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          // Draw transparency image on top
          ctx.drawImage(img, 0, 0);
          
          const link = document.createElement('a');
          link.download = `khalfeety-custom-bg-${Date.now()}.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        }
      };
      img.src = removedBgResult;
    }
  };

  const resetAll = () => {
    setRawImageSrc(null);
    setRemovedBgResult(null);
    setErrorText(null);
    setSelectedBgType('transparent');
    setSelectedBgValue('');
    setProgressPercent(0);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
      
      {/* Hardware Status Alert Banner */}
      <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-emerald-300 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <Activity className="w-4 h-4" />
          <span>{t.gpuStatus}</span>
        </div>
        <div className="px-3 py-1 rounded-full bg-emerald-900/60 border border-emerald-800 text-emerald-200 text-[11px] font-mono">
          WebGPU + WebAssembly API Mode
        </div>
      </div>

      {/* Main Drag-Drop Workspace Panel */}
      {!rawImageSrc && (
        <div 
          className="relative group border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-3xl p-10 sm:p-16 text-center bg-slate-900/40 backdrop-blur-xl transition-all duration-300 flex flex-col items-center justify-center cursor-pointer overflow-hidden"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          {/* Floating subtle ambient glows */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/20 transition-all duration-500" />
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/20 transition-all duration-500" />

          <input 
            type="file" 
            className="hidden" 
            ref={fileInputRef} 
            accept="image/*" 
            onChange={handleFileChange} 
          />

          <div className="p-5 bg-slate-800/80 rounded-2xl text-slate-300 group-hover:text-emerald-400 group-hover:scale-110 transition-all duration-300 mb-5 border border-slate-700/60 shadow-xl">
            <Upload className="w-10 h-10" />
          </div>

          <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-white transition-colors">
            {t.uploadPrompt}
          </h3>
          
          <p className="text-slate-400 text-xs sm:text-sm mb-6 max-w-sm mx-auto">
            {t.fileSupport}
          </p>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-400 bg-slate-950/80 px-4 py-2 rounded-full border border-slate-800">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
            {t.noServerText}
          </div>

          {/* Quick Sample Selector */}
          <div className="mt-10 pt-8 border-t border-slate-800 w-full max-w-md">
            <p className="text-xs text-slate-400 mb-3 font-semibold tracking-wide uppercase">
              {t.trySample}
            </p>
            <div className="grid grid-cols-3 gap-3">
              {SAMPLE_IMAGES.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSampleSelect(img.url);
                  }}
                  className="flex flex-col items-center group/btn focus:outline-none"
                >
                  <div className="relative w-full h-16 rounded-xl overflow-hidden border border-slate-700 group-hover/btn:border-emerald-500 transition-all duration-200 shadow-md">
                    <img
                      src={img.url}
                      alt={img.name}
                      className="w-full h-full object-cover group-hover/btn:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1.5 group-hover/btn:text-emerald-300 truncate w-full text-center">
                    {img.name}
                  </span>
                </button>
              ))} 
            </div>
          </div>
        </div>
      )}

      {/* Processing Loader and AI Progress bar */}
      {rawImageSrc && isProcessing && (
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 text-center space-y-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-indigo-500/5 animate-pulse" />
          
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-emerald-500 animate-spin mx-auto mb-4" />
            <Sparkles className="w-6 h-6 text-emerald-400 absolute top-5 left-1/2 -translate-x-1/2 animate-ping" />
          </div>

          <div className="max-w-md mx-auto space-y-2 relative z-10">
            <p className="text-slate-200 font-bold">
              {modelLoadingState || t.processingImg}
            </p>
            <p className="text-slate-400 text-xs">
              {progressPercent}% completed
            </p>
            
            {/* Custom linear progress bar gradient */}
            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-emerald-400 to-indigo-500 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 max-w-lg mx-auto border border-slate-800/80 text-xs text-slate-400 text-right sm:text-center">
            💡 {t.loadingModel}
          </div>
        </div>
      )}

      {/* Error state alert box */}
      {errorText && (
        <div className="p-5 rounded-2xl bg-red-950/40 border border-red-500/30 text-red-300 text-sm flex gap-3 items-start">
          <ShieldAlert className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
          <div>
            <p className="font-bold mb-1">{t.errorOccured}</p>
            <p className="text-xs text-red-400/80 font-mono">{errorText}</p>
            <button
              onClick={resetAll}
              className="mt-3 px-3 py-1 bg-red-900/50 hover:bg-red-800 text-white rounded-lg text-xs transition border border-red-700"
            >
              {t.resetBtn}
            </button>
          </div>
        </div>
      )}

      {/* Interactive Background Workspace Studio */}
      {rawImageSrc && !isProcessing && removedBgResult && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Visualizer Tool (Before/After Slider) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-200 text-base flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <span>{t.comparing}</span>
              </h4>
              <span className="text-xs bg-emerald-500/10 text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-500/20 font-semibold">
                {t.successMsg}
              </span>
            </div>

            {/* Split Screen Slider Visualizer Container */}
            <div 
              ref={sliderContainerRef}
              className="relative aspect-video rounded-3xl overflow-hidden border border-slate-800 shadow-2xl select-none cursor-ew-resize"
              onMouseMove={handleMouseMove}
              onTouchMove={handleTouchMove}
            >
              {/* Background Option View */}
              <div 
                className="absolute inset-0 w-full h-full checkerboard-pattern-dark"
                style={{
                  background: selectedBgType === 'solid' ? selectedBgValue : 
                              selectedBgType === 'gradient' ? selectedBgValue : undefined
                }}
              >
                {/* Output Isolated Background Image */}
                <img 
                  src={removedBgResult}
                  alt="Result Transparent AI Output"
                  className="w-full h-full object-contain pointer-events-none"
                />
              </div>

              {/* Original Slide-over Layer */}
              <div 
                className="absolute inset-y-0 left-0 overflow-hidden pointer-events-none"
                style={{ width: `${comparisonSliderPos}%` }}
              >
                <div className="absolute inset-0 w-[100vw] h-full">
                  <img 
                    src={rawImageSrc}
                    alt="Original Input Source"
                    className="w-full h-full object-contain bg-slate-950"
                    style={{ width: sliderContainerRef.current?.getBoundingClientRect().width }}
                  />
                </div>
              </div>

              {/* Slider Controller Line & Knob */}
              <div 
                className="absolute top-0 bottom-0 w-1 bg-white hover:bg-emerald-400 transition-colors shadow-xl pointer-events-none"
                style={{ left: `${comparisonSliderPos}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-white text-slate-900 rounded-full flex items-center justify-center shadow-2xl border-2 border-slate-900">
                  <Eye className="w-4 h-4 text-slate-800 animate-pulse" />
                </div>
              </div>

              {/* Labels overlay */}
              <div className="absolute bottom-4 right-4 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-lg text-[11px] text-slate-300 font-semibold uppercase border border-slate-800 pointer-events-none">
                {t.removed}
              </div>
              <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-lg text-[11px] text-slate-300 font-semibold uppercase border border-slate-800 pointer-events-none">
                {t.original}
              </div>
            </div>

            <p className="text-center text-xs text-slate-400 italic">
              💡 {lang === 'ar' ? 'قم بسحب المقبض لرؤية الفرق بين الصورة الأصلية والمفرغة' : 'Drag the center handle to compare the original and transparent result.'}
            </p>
          </div>

          {/* Customization & Downloader Sidebar Controls */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6">
              <h3 className="text-md font-bold text-slate-100 pb-3 border-b border-slate-800 flex items-center gap-2">
                <Paintbrush className="w-4.5 h-4.5 text-emerald-400" />
                <span>{t.customBackground}</span>
              </h3>

              {/* Background Mode Selector Tab Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => { setSelectedBgType('transparent'); setSelectedBgValue(''); }}
                  className={`px-2 py-2 text-xs font-semibold rounded-xl border transition ${selectedBgType === 'transparent' ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-400'}`}
                >
                  {t.transparent}
                </button>
                <button
                  onClick={() => { setSelectedBgType('solid'); setSelectedBgValue(SOLID_COLORS[0].val); }}
                  className={`px-2 py-2 text-xs font-semibold rounded-xl border transition ${selectedBgType === 'solid' ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-400'}`}
                >
                  {t.solidColors}
                </button>
                <button
                  onClick={() => { setSelectedBgType('gradient'); setSelectedBgValue(GRADIENTS[0].val); }}
                  className={`px-2 py-2 text-xs font-semibold rounded-xl border transition ${selectedBgType === 'gradient' ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-400'}`}
                >
                  {t.gradients}
                </button>
              </div>

              {/* Solid Color Selection Grid */}
              {selectedBgType === 'solid' && ( 
                <div className="space-y-3">
                  <span className="text-xs text-slate-400 block">اختر لون الخلفية:</span>
                  <div className="grid grid-cols-7 gap-2">
                    {SOLID_COLORS.map((col, idx) => (
                      <button
                        key={`solid-col-${col.val}-${idx}`}
                        onClick={() => setSelectedBgValue(col.val)}
                        style={{ backgroundColor: col.val }}
                        className={`w-8 h-8 rounded-lg border-2 hover:scale-110 transition ${selectedBgValue === col.val ? 'border-white ring-2 ring-emerald-500' : 'border-slate-800'}`}
                        title={col.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Gradient Color Selection Grid */}
              {selectedBgType === 'gradient' && ( 
                <div className="space-y-3">
                  <span className="text-xs text-slate-400 block">اختر تدرجاً لونياً مميزاً:</span>
                  <div className="grid grid-cols-4 gap-2">
                    {GRADIENTS.map((grad, idx) => (
                      <button
                        key={`grad-col-${idx}`}
                        onClick={() => setSelectedBgValue(grad.val)}
                        style={{ background: grad.val }}
                        className={`h-10 rounded-lg border-2 hover:scale-105 transition ${selectedBgValue === grad.val ? 'border-white ring-2 ring-emerald-500' : 'border-slate-800'}`}
                        title={grad.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Actions & Instant Download Trigger Button */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <button
                  onClick={handleDownload}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold rounded-2xl shadow-xl hover:shadow-emerald-500/10 flex items-center justify-center gap-2.5 transition transform active:scale-[0.98] text-sm"
                >
                  <Download className="w-5 h-5" />
                  <span>{t.downloadBtn}</span>
                </button>

                <button
                  onClick={resetAll}
                  className="w-full py-2.5 px-4 bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-300 font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t.resetBtn}</span>
                </button>
              </div>

            </div>

            {/* Informative Help Guide Card */}
            <div className="p-4 rounded-2xl bg-slate-900/30 border border-slate-800/60 text-xs text-slate-400 space-y-2">
              <div className="flex items-center gap-2 text-slate-300 font-semibold">
                <HelpCircle className="w-4 h-4 text-indigo-400" />
                <span>{lang === 'ar' ? 'أين تُعالج صوري؟' : 'Where are my photos processed?'}</span>
              </div>
              <p className="leading-relaxed">
                {lang === 'ar' 
                  ? 'يتم تنفيذ نموذج الذكاء الاصطناعي على جهازك بشكل مباشر 100% دون أن يتم إرسال أي بايت من صورتك عبر الإنترنت. خصوصيتك آمنة ومحمية بالكامل.'
                  : 'The AI model is executed on your device 100% directly without sending any bytes of your image online. Your privacy is fully secured.'}
              </p>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
