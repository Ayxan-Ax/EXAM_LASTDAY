'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Moon, Sun, ArrowLeft } from 'lucide-react';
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

const shuffleQuestionOptions = (q: Question): Question => {
  if (q.correctAnswer === '?') return q;

  const keys = ['a', 'b', 'c', 'd', 'e'] as const;
  const validEntries = keys
    .map((k) => ({ key: k, text: q.options[k] }))
    .filter((entry) => entry.text.trim() !== '');

  const shuffled = [...validEntries].sort(() => Math.random() - 0.5);

  const newOptions: Question['options'] = { a: '', b: '', c: '', d: '', e: '' };
  let newCorrect: Question['correctAnswer'] = q.correctAnswer;

  shuffled.forEach((item, idx) => {
    const targetKey = keys[idx];
    newOptions[targetKey] = item.text;
    if (item.key === q.correctAnswer) {
      newCorrect = targetKey;
    }
  });

  return {
    ...q,
    options: newOptions,
    correctAnswer: newCorrect,
  };
};

export default function FelsefePage() {
  const [screen, setScreen] = useState<Screen>('setup');
  const [range, setRange] = useState<QuestionRange>('1-50');
  const [mode, setMode] = useState<QuizMode>('instant');
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, 'a' | 'b' | 'c' | 'd' | 'e'>>({});
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('exam-theme') === 'dark';
    }
    return false;
  });
  const [mistakes, setMistakes] = useState<MistakeStat[]>([]);

  const fetchMistakes = useCallback(async () => {
    try {
      const res = await fetch('/api/mistakes');
      if (res.ok) {
        const data: MistakeStat[] = await res.json();
        setMistakes(data);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/mistakes');
        if (res.ok && !cancelled) {
          const data: MistakeStat[] = await res.json();
          setMistakes(data);
        }
      } catch (err) {
        console.error(err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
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
      filtered = [...felsefeQuestions]
        .sort(() => Math.random() - 0.5)
        .slice(0, 50)
        .map(shuffleQuestionOptions);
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
      console.error(err);
    }

    setScreen('result');
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] text-[#111827] dark:text-[#EDEDED] py-10 px-4 transition-colors">
      <div className="max-w-2xl mx-auto flex items-center justify-between mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs text-[#71717A] hover:text-[#111827] dark:hover:text-[#EDEDED]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Ana səhifə
        </Link>

        <button
          onClick={toggleTheme}
          aria-label="Temanı dəyiş"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E5E7EB] dark:border-[#262626] bg-white dark:bg-[#141414] text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-[#EDEDED] transition-colors cursor-pointer"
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