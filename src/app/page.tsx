'use client';

import { useState, useMemo, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { felsefeQuestions } from '@/data/felsefe';
import { Question, QuestionRange, QuizMode } from '@/types/quiz';
import SetupScreen from '@/components/SetupScreen';
import QuizScreen from '@/components/QuizScreen';
import ResultScreen from '@/components/ResultScreen';

type Screen = 'setup' | 'quiz' | 'result';

export default function HomePage() {
  const [screen, setScreen] = useState<Screen>('setup');
  const [range, setRange] = useState<QuestionRange>('1-50');
  const [mode, setMode] = useState<QuizMode>('instant');
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, 'a' | 'b' | 'c' | 'd' | 'e'>>({});
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('exam-theme');
    if (saved === 'dark') {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('exam-theme', next ? 'dark' : 'light');
      return next;
    });
  };

  const issueCount = useMemo(
    () => felsefeQuestions.filter((q) => Boolean(q.issue)).length,
    []
  );

  const startQuiz = () => {
    let filtered: Question[] = [];
    if (range === 'mix') {
      filtered = [...felsefeQuestions].sort(() => Math.random() - 0.5);
    } else {
      const [start, end] = range.split('-').map(Number);
      filtered = felsefeQuestions.filter((q) => q.id >= start && q.id <= end);
    }
    setActiveQuestions(filtered);
    setAnswers({});
    setCurrentIndex(0);
    setScreen('quiz');
  };

  return (
    <main className="min-h-screen bg-[#F4F6F4] dark:bg-[#0B120F] text-[#141A17] dark:text-[#E7ECE9] py-10 px-4 transition-colors">
      <div className="max-w-2xl mx-auto flex justify-end mb-4">
        <button
          onClick={toggleTheme}
          aria-label="Temanı dəyiş"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDE3DF] dark:border-[#22332B] bg-white dark:bg-[#111A16] text-xs font-medium text-[#141A17] dark:text-[#E7ECE9] hover:border-[#0F3D2E] dark:hover:border-[#2F7A5D] transition-colors cursor-pointer"
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          {isDark ? 'Light' : 'Dark'}
        </button>
      </div>

      {screen === 'setup' && (
        <SetupScreen
          selectedRange={range}
          onRangeChange={setRange}
          selectedMode={mode}
          onModeChange={setMode}
          onStart={startQuiz}
          totalQuestions={felsefeQuestions.length}
          issueCount={issueCount}
        />
      )}

      {screen === 'quiz' && activeQuestions.length > 0 && (
        <QuizScreen
          questions={activeQuestions}
          currentIndex={currentIndex}
          answers={answers}
          mode={mode}
          onSelectAnswer={(qId, opt) =>
            setAnswers((prev) => ({ ...prev, [qId]: opt }))
          }
          onNavigate={setCurrentIndex}
          onRestart={startQuiz}
          onFinish={() => setScreen('result')}
          onExit={() => setScreen('setup')}
        />
      )}

      {screen === 'result' && (
        <ResultScreen
          questions={activeQuestions}
          answers={answers}
          onRestart={startQuiz}
          onHome={() => setScreen('setup')}
        />
      )}
    </main>
  );
}