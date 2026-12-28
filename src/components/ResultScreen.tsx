'use client';

import { useState } from 'react';
import { Question } from '@/types/quiz';
import { RotateCcw, Home, Check, X, AlertTriangle } from 'lucide-react';

interface ResultScreenProps {
  questions: Question[];
  answers: Record<number, 'a' | 'b' | 'c' | 'd' | 'e'>;
  onRestart: () => void;
  onHome: () => void;
}

export default function ResultScreen({
  questions,
  answers,
  onRestart,
  onHome,
}: ResultScreenProps) {
  const [filter, setFilter] = useState<'all' | 'wrong' | 'issues'>('all');

  const correctCount = questions.filter(
    (q) => q.correctAnswer !== '?' && answers[q.id] === q.correctAnswer
  ).length;
  const wrongCount = questions.filter(
    (q) => q.correctAnswer !== '?' && answers[q.id] && answers[q.id] !== q.correctAnswer
  ).length;
  const unansweredCount = questions.filter((q) => !answers[q.id]).length;
  const percentage = Math.round((correctCount / questions.length) * 100);

  const filteredQuestions = questions.filter((q) => {
    if (filter === 'wrong') return q.correctAnswer !== '?' && answers[q.id] !== q.correctAnswer;
    if (filter === 'issues') return Boolean(q.issue);
    return true;
  });

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="bg-white dark:bg-[#111A16] border border-[#DDE3DF] dark:border-[#22332B] rounded-lg p-6 space-y-5 transition-colors">
        <div className="flex items-end justify-between border-b border-[#DDE3DF] dark:border-[#22332B] pb-4">
          <div>
            <p className="text-xs font-mono text-[#5C6660] dark:text-[#8E9C94] uppercase">
              Yekun nəticə
            </p>
            <h2 className="text-3xl font-bold text-[#0F3D2E] dark:text-[#6EE7B7]">
              {percentage}%
            </h2>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F3D2E] hover:bg-[#16523E] dark:bg-[#1A4D3A] dark:hover:bg-[#22634B] text-white text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Yenidən
            </button>
            <button
              onClick={onHome}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DDE3DF] dark:border-[#22332B] hover:border-[#0F3D2E] dark:hover:border-[#2F7A5D] text-[#141A17] dark:text-[#E7ECE9] text-xs font-medium cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" /> Ana səhifə
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-lg border border-[#DDE3DF] dark:border-[#22332B] bg-[#F4F6F4] dark:bg-[#0B120F]">
            <div className="text-xl font-bold text-[#0F3D2E] dark:text-[#6EE7B7]">
              {correctCount}
            </div>
            <div className="text-xs text-[#5C6660] dark:text-[#8E9C94]">Düzgün</div>
          </div>
          <div className="p-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40">
            <div className="text-xl font-bold text-red-700 dark:text-red-300">
              {wrongCount}
            </div>
            <div className="text-xs text-red-700/80 dark:text-red-300/80">Səhv</div>
          </div>
          <div className="p-3 rounded-lg border border-[#DDE3DF] dark:border-[#22332B] bg-white dark:bg-[#0B120F]">
            <div className="text-xl font-bold text-[#141A17] dark:text-[#E7ECE9]">
              {unansweredCount}
            </div>
            <div className="text-xs text-[#5C6660] dark:text-[#8E9C94]">Boş</div>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {(['all', 'wrong', 'issues'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              filter === f
                ? 'bg-[#0F3D2E] border-[#0F3D2E] dark:bg-[#1A4D3A] dark:border-[#2F7A5D] text-white'
                : 'bg-white dark:bg-[#111A16] border-[#DDE3DF] dark:border-[#22332B] text-[#5C6660] dark:text-[#8E9C94] hover:border-[#0F3D2E] dark:hover:border-[#2F7A5D]'
            }`}
          >
            {f === 'all' && 'Hamısı'}
            {f === 'wrong' && 'Səhv və Boşlar'}
            {f === 'issues' && 'Problemli suallar'}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filteredQuestions.map((q) => {
          const userAns = answers[q.id];
          const isCorrect = userAns === q.correctAnswer;
          return (
            <div
              key={q.id}
              className="p-4 rounded-lg border border-[#DDE3DF] dark:border-[#22332B] bg-white dark:bg-[#111A16] space-y-2 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm text-[#141A17] dark:text-[#E7ECE9] font-medium">
                  <span className="text-[#5C6660] dark:text-[#8E9C94] font-mono mr-2">
                    #{q.id}
                  </span>
                  {q.text}
                </p>
                {q.correctAnswer === '?' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                ) : isCorrect ? (
                  <Check className="w-4 h-4 text-[#0F3D2E] dark:text-[#6EE7B7] shrink-0 mt-0.5" />
                ) : (
                  <X className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                )}
              </div>
              <div className="text-xs flex flex-wrap gap-4 text-[#5C6660] dark:text-[#8E9C94]">
                <span>
                  Sənin cavabın:{' '}
                  <strong className="text-[#141A17] dark:text-[#E7ECE9] uppercase">
                    {userAns || 'Boş'}
                  </strong>
                </span>
                <span>
                  Düzgün cavab:{' '}
                  <strong className="text-[#0F3D2E] dark:text-[#6EE7B7] uppercase">
                    {q.correctAnswer}
                  </strong>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}