'use client';

import React from 'react';
import { Languages } from 'lucide-react';

interface LanguageSelectorProps {
  currentLang: 'ar' | 'en';
  setLang: (lang: 'ar' | 'en') => void;
}

export default function LanguageSelector({ currentLang, setLang }: LanguageSelectorProps) {
  return (
    <button
      onClick={() => setLang(currentLang === 'ar' ? 'en' : 'ar')}
      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition text-sm"
    >
      <Languages className="w-4 h-4 text-emerald-400" />
      <span>
        {currentLang === 'ar' ? 'English (EN)' : 'العربية (AR)'}
      </span>
    </button>
  );
}
