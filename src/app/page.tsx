'use client';

import React, { useState } from 'react';
import { 
  Sparkles, 
  ShieldAlert, 
  FileImage, 
  Cpu, 
  Layers, 
  Github,
  Heart
} from 'lucide-react';
import BackgroundRemover from '../components/BackgroundRemover';
import LanguageSelector from '../components/LanguageSelector';

export default function Page() {
  const [lang, setLang] = useState<'ar' | 'en'>('ar');

  return (
    <main className="min-h-screen relative overflow-x-hidden pb-16">
      {/* Ambient glowing blobs in the background styling */}
      <div className="absolute top-0 left-1/4 w-[40vw] h-[40vw] rounded-full bg-emerald-950/20 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-[30vh] right-10 w-[30vw] h-[30vw] rounded-full bg-indigo-950/20 blur-[100px] pointer-events-none -z-10" />

      {/* Sticky Premium Top Header Nav Bar */}
      <header className="border-b border-slate-900/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo brand signature */}
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-indigo-500 p-0.5 shadow-lg shadow-emerald-500/10 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-100 leading-tight text-sm sm:text-base tracking-wide">
                {lang === 'ar' ? 'خلفيتي AI' : 'Khalfeety AI'}
              </span>
              <span className="text-[10px] text-emerald-400/80 font-mono font-bold tracking-widest">
                RMBG v1.4 WEB
              </span>
            </div>
          </div>

          {/* Right Header Navigation Actions */}
          <div className="flex items-center gap-4">
            <LanguageSelector currentLang={lang} setLang={setLang} />
            <a 
              href="#how-it-works" 
              className="hidden md:inline-block text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              {lang === 'ar' ? 'كيف يعمل؟' : 'How it works'}
            </a>
          </div>

        </div>
      </header>

      {/* Hero Welcome Headline Banner */}
      <section className="max-w-4xl mx-auto text-center px-4 pt-10 sm:pt-16 pb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/10 to-indigo-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold mb-6 animate-fade-in-up">
          <Sparkles className="w-3.5 h-3.5" />
          <span>
            {lang === 'ar' ? 'ذكاء اصطناعي محلي 100% داخل المتصفح' : '100% Local Browser-Based AI'}
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-white to-slate-300 tracking-tight leading-tight sm:leading-none mb-6 max-w-3xl mx-auto">
          {lang === 'ar' ? (
            <>
              إزالة خلفية الصور <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">بنقرة واحدة</span> وبخصوصية تامة
            </>
          ) : (
            <>
              Remove Image Backgrounds <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">Instantly</span> inside your Browser
            </>
          )}
        </h1>

        <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          {lang === 'ar' 
            ? 'وداعاً لرفع صورك الخاصة إلى خوادم خارجية. يتيح لك تطبيق خلفيتي تفريغ الصور والحصول على ملفات PNG شفافة عالية الجودة فوراً باستخدام معالج الرسومات لجهازك.'
            : 'No more uploading private photographs to external servers. Khalfeety unlocks pure browser-level AI to erase background grids using your local GPU performance.'}
        </p>
      </section>

      {/* Main Core Interactive Component Section */}
      <section className="px-4 sm:px-6 lg:px-8">
        <BackgroundRemover lang={lang} />
      </section>

      {/* Feature Benefit Grid section */}
      <section id="how-it-works" className="max-w-5xl mx-auto px-4 mt-24 pt-16 border-t border-slate-900 space-y-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-100">
            {lang === 'ar' ? 'لماذا تطبيق خلفيتي AI هو الأفضل؟' : 'Why Choose Khalfeety AI?'}
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            {lang === 'ar' ? 'مزايا فريدة تعيد تعريف تحرير الصور الذكي' : 'Key architectural advantages engineered for creators'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Benefit item 1 */}
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-4 hover:border-slate-700 transition">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-200">
              {lang === 'ar' ? 'معالجة محلية بالكامل' : 'Local Computing Power'}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {lang === 'ar' 
                ? 'لا يتم إرسال صورك إلى أي خادم، بل يتم تشغيل النموذج البرمجي RMBG-1.4 بالكامل داخل محرك JavaScript في متصفحك.'
                : 'Your raw photographs never leave your desktop. RMBG-1.4 parameters load straight into your browser memory to secure absolute safety.'}
            </p>
          </div>

          {/* Benefit item 2 */}
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-4 hover:border-slate-700 transition">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-200">
              {lang === 'ar' ? 'تركيب فوري للخلفيات' : 'Instant Composite Mockups'}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {lang === 'ar' 
                ? 'احصل على صورة شفافة تماماً أو قم بتخصيص خلفية بألوان صلبة أو تدرجات جذابة وتنزيلها مباشرة.'
                : 'Export pure transparent PNG assets, or overlay isolated product elements on beautiful solid backgrounds or gradients seamlessly.'}
            </p>
          </div>

          {/* Benefit item 3 */}
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-4 hover:border-slate-700 transition">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
              <FileImage className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-200">
              {lang === 'ar' ? 'تحميل مجاني وبلا قيود' : '100% Free & Unlimited'}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {lang === 'ar' 
                ? 'لا يوجد حدود يومية لعدد الصور أو قيود على أبعاد الصور المحملة، استخدام لا نهائي ومجاني بالكامل.'
                : 'Zero daily limits, zero hidden paywalls, and no subscription packages. Simply load, segment backgrounds, and enjoy.'}
            </p>
          </div>

        </div>
      </section>

      {/* Bottom Footer block with branding credits */}
      <footer className="max-w-7xl mx-auto px-4 mt-28 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-1">
          <span>{lang === 'ar' ? 'خلفيتي AI © ٢٠٢٥ - كافة الحقوق محفوظة' : 'Khalfeety AI © 2025 - All Rights Reserved'}</span>
        </div>
        <div className="flex items-center gap-2">
          <span>
            {lang === 'ar' ? 'صنع بكل حب' : 'Crafted with'}
          </span>
          <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
          <span>
            {lang === 'ar' ? 'باستخدام تكنولوجيا الويب الحديثة' : 'using WebGPU technology'}
          </span>
        </div>
      </footer>
    </main>
  );
}
