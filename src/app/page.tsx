'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Moon, Sun } from 'lucide-react';

export default function HomePage() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('exam-theme') === 'dark';
    }
    return false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem('exam-theme', next ? 'dark' : 'light');
      return next;
    });
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] text-[#111827] dark:text-[#EDEDED] flex items-center justify-center p-4 transition-colors">
      <button
        onClick={toggleTheme}
        aria-label="Temanı dəyiş"
        className="fixed top-4 right-4 z-50 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E5E7EB] dark:border-[#262626] bg-white dark:bg-[#141414] text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-[#EDEDED] transition-colors cursor-pointer"
      >
        {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        {isDark ? 'Light' : 'Dark'}
      </button>

      <div className="w-full max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          href="/felsefe"
          className="p-6 rounded-lg border border-[#E5E7EB] dark:border-[#262626] bg-white dark:bg-[#141414] hover:border-[#111827]/30 dark:hover:border-[#EDEDED]/30 transition-colors flex items-center justify-between"
        >
          <span className="text-base font-semibold tracking-tight">Fəlsəfə</span>
          <ArrowRight className="w-4 h-4 text-[#71717A]" />
        </Link>

        <Link
          href="/xdaik"
          className="p-6 rounded-lg border border-[#E5E7EB] dark:border-[#262626] bg-white dark:bg-[#141414] hover:border-[#111827]/30 dark:hover:border-[#EDEDED]/30 transition-colors flex items-center justify-between"
        >
          <span className="text-base font-semibold tracking-tight">XDAIK English</span>
          <ArrowRight className="w-4 h-4 text-[#71717A]" />
        </Link>
      </div>
    </main>
  );
}