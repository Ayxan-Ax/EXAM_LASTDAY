'use client';

import { QuestionRange, QuizMode } from '@/types/quiz';
import { Shuffle, ArrowRight } from 'lucide-react';

interface SetupScreenProps {
  selectedRange: QuestionRange;
  onRangeChange: (range: QuestionRange) => void;
  selectedMode: QuizMode;
  onModeChange: (mode: QuizMode) => void;
  onStart: () => void;
  totalQuestions: number;
  issueCount: number;
  mistakeCount: number;
}

const RANGES: { id: QuestionRange; label: string; desc: string }[] = [
  { id: '1-50', label: '1 – 50', desc: 'Fəlsəfənin əsasları, Şərq və Antik' },
  { id: '51-100', label: '51 – 100', desc: 'Orta əsrlər, Azərbaycan maarifçiliyi' },
  { id: '101-150', label: '101 – 150', desc: 'İntibah, Yeni dövr, Varlıq və Şüur' },
  { id: '151-200', label: '151 – 200', desc: 'İdrak nəzəriyyəsi, Elm və Dialektika' },
  { id: '201-250', label: '201 – 250', desc: 'Kateqoriyalar, İnsan fəlsəfəsi' },
  { id: '251-300', label: '251 – 300', desc: 'İctimai şüur, Mədəniyyət, Sivilizasiya' },
  { id: 'mix', label: '1 – 300 Mix', desc: 'Bütün suallar qarışıq ardıcıllıqla' },
];

export default function SetupScreen({
  selectedRange,
  onRangeChange,
  selectedMode,
  onModeChange,
  onStart,
  totalQuestions,
  issueCount,
  mistakeCount,
}: SetupScreenProps) {
  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-[#111A16] border border-[#DDE3DF] dark:border-[#22332B] rounded-lg p-6 sm:p-8 space-y-8 transition-colors">
      <header className="border-b border-[#DDE3DF] dark:border-[#22332B] pb-5 space-y-1.5">
        <div className="flex items-center justify-between text-xs font-mono text-[#0F3D2E] dark:text-[#6EE7B7] uppercase tracking-wider">
          <span>Fəlsəfə • Test bazası</span>
          <span>{totalQuestions} sual</span>
        </div>
        <h1 className="text-2xl font-bold text-[#141A17] dark:text-[#E7ECE9] tracking-tight">
          İmtahan Hazırlığı
        </h1>
        <p className="text-sm text-[#5C6660] dark:text-[#8E9C94]">
          Düzəliş edilmiş və yoxlama tələb edən{' '}
          <strong className="text-[#141A17] dark:text-[#E7ECE9]">{issueCount} sual</strong> xüsusi nişanlanıb.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold text-[#5C6660] dark:text-[#8E9C94] uppercase tracking-wider">
          Bölmə seçimi
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {RANGES.map((r) => {
            const isSelected = selectedRange === r.id;
            const isMix = r.id === 'mix';
            return (
              <button
                key={r.id}
                onClick={() => onRangeChange(r.id)}
                className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  isMix ? 'sm:col-span-2' : ''
                } ${
                  isSelected
                    ? 'border-[#0F3D2E] bg-[#0F3D2E] dark:border-[#2F7A5D] dark:bg-[#1A4D3A] text-white'
                    : 'border-[#DDE3DF] dark:border-[#22332B] bg-white dark:bg-[#0B120F] text-[#141A17] dark:text-[#E7ECE9] hover:border-[#0F3D2E]/50 dark:hover:border-[#2F7A5D]'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-sm">
                  {isMix && <Shuffle className="w-3.5 h-3.5" />}
                  {r.label}
                </div>
                <p
                  className={`text-xs mt-1 ${
                    isSelected ? 'text-white/75' : 'text-[#5C6660] dark:text-[#8E9C94]'
                  }`}
                >
                  {r.desc}
                </p>
              </button>
            );
          })}

          <button
            disabled={mistakeCount === 0}
            onClick={() => onRangeChange('mistakes')}
            className={`sm:col-span-2 p-3.5 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              selectedRange === 'mistakes'
                ? 'border-red-600 bg-red-600 text-white'
                : 'border-red-200 dark:border-red-900 bg-red-50/60 dark:bg-red-950/30 text-red-900 dark:text-red-200 hover:border-red-500'
            }`}
          >
            <div className="flex items-center justify-between font-semibold text-sm">
              <span>Tez-tez səhv edilənlər</span>
              <span className="font-mono text-xs">{mistakeCount} sual</span>
            </div>
            <p
              className={`text-xs mt-1 ${
                selectedRange === 'mistakes'
                  ? 'text-white/80'
                  : 'text-red-800/75 dark:text-red-300/75'
              }`}
            >
              {mistakeCount > 0
                ? 'Ən çox səhv etdiyin sualları təkrar işlə'
                : 'Hələ səhv edilən sual qeydə alınmayıb'}
            </p>
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold text-[#5C6660] dark:text-[#8E9C94] uppercase tracking-wider">
          Yoxlama rejimi
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            onClick={() => onModeChange('instant')}
            className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
              selectedMode === 'instant'
                ? 'border-[#0F3D2E] bg-[#0F3D2E]/5 dark:border-[#2F7A5D] dark:bg-[#1A4D3A]/30 text-[#0F3D2E] dark:text-[#6EE7B7]'
                : 'border-[#DDE3DF] dark:border-[#22332B] bg-white dark:bg-[#0B120F] text-[#141A17] dark:text-[#E7ECE9] hover:border-[#0F3D2E]/50 dark:hover:border-[#2F7A5D]'
            }`}
          >
            <div className="font-semibold text-sm">Dərhal yoxla</div>
            <p className="text-xs text-[#5C6660] dark:text-[#8E9C94] mt-1">
              Varianta basan kimi cavabı göstərir
            </p>
          </button>

          <button
            onClick={() => onModeChange('submit')}
            className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
              selectedMode === 'submit'
                ? 'border-[#0F3D2E] bg-[#0F3D2E]/5 dark:border-[#2F7A5D] dark:bg-[#1A4D3A]/30 text-[#0F3D2E] dark:text-[#6EE7B7]'
                : 'border-[#DDE3DF] dark:border-[#22332B] bg-white dark:bg-[#0B120F] text-[#141A17] dark:text-[#E7ECE9] hover:border-[#0F3D2E]/50 dark:hover:border-[#2F7A5D]'
            }`}
          >
            <div className="font-semibold text-sm">Submit ilə yoxla</div>
            <p className="text-xs text-[#5C6660] dark:text-[#8E9C94] mt-1">
              Hamısını bitirib sonda nəticəni gör
            </p>
          </button>
        </div>
      </section>

      <button
        onClick={onStart}
        className="w-full py-3 rounded-lg bg-[#0F3D2E] hover:bg-[#16523E] dark:bg-[#1A4D3A] dark:hover:bg-[#22634B] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        Başla <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}