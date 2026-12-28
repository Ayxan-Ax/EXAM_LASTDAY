'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { Moon, Sun } from 'lucide-react';
import { felsefeQuestions } from '@/data/felsefe';
import { Question, QuestionRange, QuizMode } from '@/types/quiz';
import SetupScreen from '@/components/SetupScreen';
import QuizScreen from '@/components/QuizScreen';
import ResultScreen from '@/components/ResultScreen';

type Screen = 'setup' | 'quiz' | 'result';

export interface MistakeStat {
  questionId: number;
  wrongCount: number;
}

export default function HomePage() {
  const [screen, setScreen] = useState<Screen>('setup');
  const [range, setRange] = useState<QuestionRange>('1-50');
  const [mode, setMode] = useState<QuizMode>('instant');
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, 'a' | 'b' | 'c' | 'd' | 'e'>>({});
  const [isDark, setIsDark] = useState(false);
  const [mistakes, setMistakes] = useState<MistakeStat[]>([]);

  const fetchMistakes = useCallback(async () => {
    try {
      const res = await fetch('/api/mistakes');
      if (res.ok) {
        const data: MistakeStat[] = await res.json();
        setMistakes(data);
      }
    } catch (err) {
      console.error('Səhv suallar oxunmadı:', err);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('exam-theme');
    if (saved === 'dark') {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
    fetchMistakes();
  }, [fetchMistakes]);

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
    } else if (range === 'mistakes') {
      const mistakeIds = mistakes.map((m) => m.questionId);
      filtered = mistakeIds
        .map((id) => felsefeQuestions.find((q) => q.id === id))
        .filter((q): q is Question => Boolean(q));
    } else {
      const [start, end] = range.split('-').map(Number);
      filtered = felsefeQuestions.filter((q) => q.id >= start && q.id <= end);
    }
    setActiveQuestions(filtered);
    setAnswers({});
    setScreen('quiz');
  };

  const finishQuiz = async () => {
    const correct = activeQuestions.filter(
      (q) => q.correctAnswer !== '?' && answers[q.id] === q.correctAnswer
    ).length;

    const wrongAnswers = activeQuestions
      .filter(
        (q) =>
          q.correctAnswer !== '?' &&
          answers[q.id] &&
          answers[q.id] !== q.correctAnswer
      )
      .map((q) => ({
        questionId: q.id,
        selectedOpt: answers[q.id],
        correctOpt: q.correctAnswer,
      }));

    try {
      await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: 'felsefe',
          range,
          mode,
          total: activeQuestions.length,
          correct,
          wrong: wrongAnswers.length,
          wrongAnswers,
        }),
      });
      await fetchMistakes();
    } catch (err) {
      console.error('Nəticə bazaya yazılmadı:', err);
    }

    setScreen('result');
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
          mistakeCount={mistakes.length}
        />
      )}

      {screen === 'quiz' && activeQuestions.length > 0 && (
        <QuizScreen
          questions={activeQuestions}
          answers={answers}
          mode={mode}
          onSelectAnswer={(qId, opt) =>
            setAnswers((prev) => ({ ...prev, [qId]: opt }))
          }
          onRestart={startQuiz}
          onFinish={finishQuiz}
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