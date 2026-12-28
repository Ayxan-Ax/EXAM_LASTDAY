'use client';

import { useState, useMemo } from 'react';
import rawData from '@/data/xdaik_exam_questions.json';
import { XdaikQuestion } from '@/types/xdaik';
import { ArrowLeft, ArrowRight, RotateCcw, Shuffle, CheckCircle2, XCircle } from 'lucide-react';

interface XdaikQuizProps {
  onBack: () => void;
}

interface ExerciseSheet {
  id: string;
  section: string;
  topic: string;
  instruction: string;
  questions: XdaikQuestion[];
  wordBank: string[] | null;
}

const INSTRUCTIONS: Record<string, string> = {
  'Causative Have/Get': 'Complete the sentences using have or get and the correct form of the verb.',
  'Gerund and Infinitive': 'Complete the sentences with the correct form of the verb (gerund or to-infinitive).',
  'Present Perfect Simple vs Continuous': 'Complete the sentences using Present Perfect Simple or Continuous.',
  'Past Simple, Past Continuous and Past Perfect': 'Complete the sentences using Past Simple, Past Continuous or Past Perfect.',
  'Passive Voice': 'Rewrite the sentences using the passive voice.',
  'Passive Voice and Causative Form': 'Complete or rewrite the sentences using the passive or causative form.',
  'Innovation': 'Complete the sentences using the words in the box.',
  'Travel': 'Complete the sentences using the words in the box.',
  'Places': 'Choose the correct adjective to describe places.',
  'Emotions': 'Complete the sentences using the words in the box.',
  'Culture and Society': 'Complete the paragraph using the words in the box.',
};

function getChoiceOptions(questionText: string, correctAnswer: string): string[] | null {
  const match = questionText.match(/([A-Za-z\s']+)\s\/\s([A-Za-z\s']+)/);
  if (!match) return null;

  const leftWords = match[1].trim().split(/\s+/);
  const rightWords = match[2].trim().split(/\s+/);

  // If it's a "to + verb / verb-ing" pair
  const leftLastTwo = leftWords.slice(-2).join(' ').toLowerCase();
  if (leftLastTwo.startsWith('to ') && leftWords.length >= 2) {
    return [leftWords.slice(-2).join(' '), rightWords[0]];
  }

  const ansWordCount = correctAnswer.split('/')[0].trim().split(/\s+/).length;
  const left = leftWords.slice(-ansWordCount).join(' ');
  const right = rightWords.slice(0, ansWordCount).join(' ');
  return [left, right];
}

export default function XdaikQuiz({ onBack }: XdaikQuizProps) {
  const sheets = useMemo<ExerciseSheet[]>(() => {
    const seen = new Set<string>();
    const filtered = (rawData.questions as XdaikQuestion[]).filter((q) => {
      if (q.section !== 'Grammar' && q.section !== 'Vocabulary') return false;
      if (Array.isArray(q.correct_answer)) return false;
      if (seen.has(q.id)) return false;
      seen.add(q.id);
      return true;
    });

    const groups = new Map<string, XdaikQuestion[]>();
    for (const q of filtered) {
      const key = `${q.section}::${q.topic}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(q);
    }

    const result: ExerciseSheet[] = [];
    for (const [key, items] of groups.entries()) {
      const [section, topic] = key.split('::');
      for (let i = 0; i < items.length; i += 10) {
        const chunk = items.slice(i, i + 10);
        const partNum = Math.floor(i / 10) + 1;
        const totalParts = Math.ceil(items.length / 10);
        let bank: string[] | null = null;
        const bankItem = chunk.find((q) => q.explanation?.startsWith('Word bank:'));
        if (bankItem && bankItem.explanation) {
          bank = bankItem.explanation
            .replace('Word bank:', '')
            .replace(/\.$/, '')
            .split(',')
            .map((w) => w.trim())
            .filter(Boolean);
        }
        result.push({
          id: `${key}-${partNum}`,
          section,
          topic: totalParts > 1 ? `${topic} (${partNum})` : topic,
          instruction: INSTRUCTIONS[topic] ?? topic,
          questions: chunk,
          wordBank: bank,
        });
      }
    }
    return result;
  }, []);

  const [selectedSheetId, setSelectedSheetId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'All' | 'Grammar' | 'Vocabulary'>('All');
  const [gapValues, setGapValues] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const activeSheet = useMemo(
    () => sheets.find((s) => s.id === selectedSheetId) ?? null,
    [sheets, selectedSheetId]
  );

  const visibleSheets = useMemo(() => {
    if (filter === 'All') return sheets;
    return sheets.filter((s) => s.section === filter);
  }, [sheets, filter]);

  const normalize = (val: string) =>
    val.toLowerCase().replace(/[.,!?;:]/g, '').replace(/\s+/g, ' ').trim();

  const openSheet = (id: string) => {
    setSelectedSheetId(id);
    setGapValues({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openRandomSheet = () => {
    const pool = visibleSheets.length > 0 ? visibleSheets : sheets;
    const random = pool[Math.floor(Math.random() * pool.length)];
    if (random) openSheet(random.id);
  };

  const checkQuestion = (q: XdaikQuestion): boolean => {
    const expectedParts = (q.correct_answer as string)
      .split(';')
      .map((part) => part.trim());

    const parts = q.question.split('______');
    const gapCount = parts.length - 1;

    if (gapCount === 0) {
      const userVal = normalize(gapValues[`${q.id}-0`] ?? '');
      const valid = (q.correct_answer as string).split('/').map(normalize);
      return valid.some((v) => userVal === v);
    }

    return expectedParts.every((expPart, idx) => {
      const userVal = normalize(gapValues[`${q.id}-${idx}`] ?? '');
      const valid = expPart.split('/').map(normalize);
      return valid.some((v) => userVal === v);
    });
  };

  if (!activeSheet) {
    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-[#141414] border border-[#E5E7EB] dark:border-[#262626] rounded-lg p-6 sm:p-8 space-y-6">
        <header className="border-b border-[#E5E7EB] dark:border-[#262626] pb-4 space-y-2">
          <button
            onClick={onBack}
            className="text-xs text-[#71717A] hover:text-[#111827] dark:hover:text-[#EDEDED] inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Ana səhifə
          </button>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono text-[#71717A] uppercase tracking-wider">
                XDAIK English
              </p>
              <h1 className="text-xl font-semibold tracking-tight">Tapşırıq seç</h1>
            </div>
            <button
              onClick={openRandomSheet}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#111827] dark:bg-[#EDEDED] text-white dark:text-[#0A0A0A] text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" /> Random
            </button>
          </div>
        </header>

        <div className="flex gap-1.5">
          {(['All', 'Grammar', 'Vocabulary'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                filter === tab
                  ? 'bg-[#111827] dark:bg-[#EDEDED] border-[#111827] dark:border-[#EDEDED] text-white dark:text-[#0A0A0A]'
                  : 'bg-transparent border-[#E5E7EB] dark:border-[#262626] text-[#71717A] hover:text-[#111827] dark:hover:text-[#EDEDED]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {visibleSheets.map((s) => (
            <button
              key={s.id}
              onClick={() => openSheet(s.id)}
              className="p-4 rounded-lg border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#0A0A0A] hover:border-[#111827]/30 dark:hover:border-[#EDEDED]/30 text-left transition-colors cursor-pointer space-y-1"
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-[#71717A]">
                <span>{s.section}</span>
                <span>{s.questions.length} sual</span>
              </div>
              <div className="font-medium text-sm flex items-center justify-between gap-2">
                <span>{s.topic}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#71717A]" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const correctCount = submitted
    ? activeSheet.questions.filter((q) => checkQuestion(q)).length
    : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-12">
      <div className="flex items-center justify-between text-xs font-medium">
        <button
          onClick={() => setSelectedSheetId(null)}
          className="inline-flex items-center gap-1 text-[#71717A] hover:text-[#111827] dark:hover:text-[#EDEDED] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Tapşırıqlara qayıt
        </button>

        <div className="flex gap-2">
          <button
            onClick={openRandomSheet}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[#E5E7EB] dark:border-[#262626] bg-white dark:bg-[#141414] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-[#EDEDED] cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" /> Random
          </button>
          <button
            onClick={() => {
              setGapValues({});
              setSubmitted(false);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[#E5E7EB] dark:border-[#262626] bg-white dark:bg-[#141414] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-[#EDEDED] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Təmizlə
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#141414] border border-[#E5E7EB] dark:border-[#262626] rounded-lg p-6 sm:p-8 space-y-6">
        <div className="space-y-1 border-b border-[#E5E7EB] dark:border-[#262626] pb-4">
          <p className="text-[11px] font-mono text-[#71717A] uppercase tracking-wider">
            {activeSheet.section} • {activeSheet.topic}
          </p>
          <h2 className="text-base sm:text-lg font-semibold">
            {activeSheet.instruction}
          </h2>
        </div>

        {activeSheet.wordBank && (
          <div className="flex flex-wrap gap-1.5 p-3 rounded-md border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#0A0A0A]">
            {activeSheet.wordBank.map((w) => (
              <span
                key={w}
                className="px-2.5 py-1 rounded bg-white dark:bg-[#141414] border border-[#E5E7EB] dark:border-[#262626] text-xs font-medium text-[#3F3F46] dark:text-[#D4D4D8]"
              >
                {w}
              </span>
            ))}
          </div>
        )}

        <ol className="space-y-5">
          {activeSheet.questions.map((q, idx) => {
            const parts = q.question.split('______');
            const choiceOpts =
              q.options === 'choice'
                ? getChoiceOptions(q.question, q.correct_answer as string)
                : null;
            const isCorrect = submitted ? checkQuestion(q) : null;

            return (
              <li key={q.id} className="space-y-1.5">
                <div className="text-sm sm:text-base leading-relaxed flex flex-wrap items-baseline gap-1">
                  <span className="font-mono text-xs text-[#71717A] mr-1.5">
                    {idx + 1}.
                  </span>

                  {parts.length > 1 ? (
                    parts.map((part, pIdx) => (
                      <span key={pIdx} className="inline-flex items-baseline gap-1">
                        <span>{part}</span>
                        {pIdx < parts.length - 1 && (
                          <input
                            type="text"
                            value={gapValues[`${q.id}-${pIdx}`] ?? ''}
                            onChange={(e) =>
                              setGapValues((prev) => ({
                                ...prev,
                                [`${q.id}-${pIdx}`]: e.target.value,
                              }))
                            }
                            disabled={submitted}
                            className={`w-28 sm:w-36 px-1.5 py-0.5 text-sm border-b bg-transparent outline-none text-center transition-colors ${
                              submitted
                                ? isCorrect
                                  ? 'border-emerald-600/60 text-emerald-700 dark:text-emerald-400'
                                  : 'border-rose-600/60 text-rose-700 dark:text-rose-400'
                                : 'border-[#A1A1AA] focus:border-[#111827] dark:border-[#52525B] dark:focus:border-[#EDEDED]'
                            }`}
                          />
                        )}
                      </span>
                    ))
                  ) : choiceOpts ? (
                    <div className="w-full space-y-2 mt-1">
                      <p>{q.question}</p>
                      <div className="flex flex-wrap gap-2">
                        {choiceOpts.map((opt) => {
                          const selected = (gapValues[`${q.id}-0`] ?? '') === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={submitted}
                              onClick={() =>
                                setGapValues((prev) => ({
                                  ...prev,
                                  [`${q.id}-0`]: opt,
                                }))
                              }
                              className={`px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                                selected
                                  ? 'bg-[#111827] dark:bg-[#EDEDED] border-[#111827] dark:border-[#EDEDED] text-white dark:text-[#0A0A0A]'
                                  : 'bg-[#FAFAFA] dark:bg-[#0A0A0A] border-[#E5E7EB] dark:border-[#262626] text-[#3F3F46] dark:text-[#D4D4D8] hover:border-[#111827]/40 dark:hover:border-[#EDEDED]/40'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="w-full space-y-2 mt-1">
                      <p>{q.question}</p>
                      <input
                        type="text"
                        value={gapValues[`${q.id}-0`] ?? ''}
                        onChange={(e) =>
                          setGapValues((prev) => ({
                            ...prev,
                            [`${q.id}-0`]: e.target.value,
                          }))
                        }
                        disabled={submitted}
                        placeholder="Cavabı yaz..."
                        className="w-full sm:w-2/3 px-2 py-1 text-sm border-b border-[#A1A1AA] focus:border-[#111827] dark:border-[#52525B] dark:focus:border-[#EDEDED] bg-transparent outline-none"
                      />
                    </div>
                  )}
                </div>

                {submitted && (
                  <div
                    className={`ml-5 text-xs flex items-center gap-1.5 ${
                      isCorrect
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Düzgün
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>
                          Düzgün cavab: <strong>{q.correct_answer as string}</strong>
                        </span>
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#262626] flex items-center justify-between gap-4">
          {!submitted ? (
            <button
              onClick={() => setSubmitted(true)}
              className="w-full py-2.5 rounded-md bg-[#111827] dark:bg-[#EDEDED] text-white dark:text-[#0A0A0A] text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
            >
              Yoxla
            </button>
          ) : (
            <div className="w-full flex items-center justify-between">
              <span className="text-sm font-medium">
                Nəticə: {correctCount} / {activeSheet.questions.length}
              </span>
              <button
                onClick={openRandomSheet}
                className="px-4 py-2 rounded-md bg-[#111827] dark:bg-[#EDEDED] text-white dark:text-[#0A0A0A] text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                Başqa tapşırıq
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}