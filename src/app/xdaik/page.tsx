'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Moon, Sun } from 'lucide-react';
import XdaikQuiz from '@/components/XdaikQuiz';

export default function XdaikPage() {
  const router = useRouter();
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
    <main className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] text-[#111827] dark:text-[#EDEDED] py-10 px-4 transition-colors">
      <button
        onClick={toggleTheme}
        aria-label="Temanı dəyiş"
        className="fixed top-4 right-4 z-50 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E5E7EB] dark:border-[#262626] bg-white dark:bg-[#141414] text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-[#EDEDED] transition-colors cursor-pointer"
      >
        {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        {isDark ? 'Light' : 'Dark'}
      </button>

      <XdaikQuiz onBack={() => router.push('/')} />
    </main>
  );
}