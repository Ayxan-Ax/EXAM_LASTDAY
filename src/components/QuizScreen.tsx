'use client';

import { Question, QuizMode } from '@/types/quiz';
import {
  AlertCircle,
  AlertTriangle,
  Info,
  RotateCcw,
} from 'lucide-react';

interface QuizScreenProps {
  questions: Question[];
  answers: Record<number, 'a' | 'b' | 'c' | 'd' | 'e'>;
  mode: QuizMode;
  onSelectAnswer: (questionId: number, option: 'a' | 'b' | 'c' | 'd' | 'e') => void;
  onRestart: () => void;
  onFinish: () => void;
  onExit: () => void;
}

const OPTION_KEYS: ('a' | 'b' | 'c' | 'd' | 'e')[] = ['a', 'b', 'c', 'd', 'e'];

export default function QuizScreen({
  questions,
  answers,
  mode,
  onSelectAnswer,
  onRestart,
  onFinish,
  onExit,
}: QuizScreenProps) {
  const answeredCount = Object.keys(answers).length;

  const renderIssueBadge = (question: Question) => {
    if (!question.issue) return null;
    const { severity, label, note } = question.issue;

    const styles = {
      critical:
        'bg-red-50 border-red-200 text-red-900 dark:bg-red-950/40 dark:border-red-900 dark:text-red-200',
      changed:
        'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-900 dark:text-amber-200',
      fixed:
        'bg-[#F4F6F4] border-[#C7D3CC] text-[#0F3D2E] dark:bg-[#0B120F] dark:border-[#22332B] dark:text-[#6EE7B7]',
    };

    const Icon =
      severity === 'critical' ? AlertCircle : severity === 'changed' ? AlertTriangle : Info;

    return (
      <div className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${styles[severity]}`}>
        <Icon className="w-4 h-4 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold uppercase tracking-wide">{label}: </span>
          <span>{note}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-12">
      <div className="sticky top-0 z-10 py-3 px-4 -mx-4 sm:mx-0 sm:rounded-lg border-b sm:border border-[#DDE3DF] dark:border-[#22332B] bg-[#F4F6F4]/95 dark:bg-[#0B120F]/95 backdrop-blur-sm flex items-center justify-between text-xs font-medium">
        <button
          onClick={onExit}
          className="text-[#5C6660] dark:text-[#8E9C94] hover:text-[#141A17] dark:hover:text-[#E7ECE9] transition-colors cursor-pointer"
        >
          ← Bölmələr
        </button>

        <span className="font-mono text-[#141A17] dark:text-[#E7ECE9]">
          Cavablanıb: {answeredCount} / {questions.length}
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              onRestart();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DDE3DF] dark:border-[#22332B] bg-white dark:bg-[#111A16] text-[#141A17] dark:text-[#E7ECE9] hover:border-[#0F3D2E] dark:hover:border-[#2F7A5D] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Yenidən
          </button>
          <button
            onClick={onFinish}
            className="px-3 py-1.5 rounded-lg bg-[#0F3D2E] hover:bg-[#16523E] dark:bg-[#1A4D3A] dark:hover:bg-[#22634B] text-white transition-colors cursor-pointer"
          >
            Bitir
          </button>
        </div>
      </div>


      <div className="space-y-4">
        {questions.map((question, idx) => {
          const selected = answers[question.id];
          const isRevealed = mode === 'instant' && Boolean(selected);

          return (
            <div
              key={question.id}
              className="bg-white dark:bg-[#111A16] border border-[#DDE3DF] dark:border-[#22332B] rounded-lg p-5 sm:p-6 space-y-4 transition-colors"
            >
              <div className="flex items-center justify-between border-b border-[#DDE3DF] dark:border-[#22332B] pb-2.5">
                <span className="text-xs font-mono font-semibold text-[#0F3D2E] dark:text-[#6EE7B7]">
                  SUAL #{question.id} ({idx + 1}/{questions.length})
                </span>
                {selected && (
                  <span className="text-[11px] font-mono text-[#0F3D2E] dark:text-[#6EE7B7]">
                    Seçildi: {selected.toUpperCase()}
                  </span>
                )}
              </div>

              {renderIssueBadge(question)}

              <h2 className="text-base font-semibold text-[#141A17] dark:text-[#E7ECE9] leading-relaxed">
                {question.text}
              </h2>

              <div className="space-y-2">
                {OPTION_KEYS.map((key) => {
                  const isSelected = selected === key;
                  const isCorrect = question.correctAnswer === key;

                  let optionClass =
                    'border-[#DDE3DF] dark:border-[#22332B] bg-white dark:bg-[#0B120F] text-[#141A17] dark:text-[#E7ECE9] hover:border-[#0F3D2E] dark:hover:border-[#2F7A5D]';
                  let letterClass =
                    'bg-[#F4F6F4] dark:bg-[#1A2620] text-[#141A17] dark:text-[#E7ECE9]';

                  if (isRevealed) {
                    if (isCorrect) {
                      optionClass =
                        'border-[#0F3D2E] bg-[#0F3D2E]/10 text-[#0F3D2E] dark:border-[#2F7A5D] dark:bg-[#1A4D3A]/35 dark:text-[#6EE7B7]';
                      letterClass = 'bg-[#0F3D2E] dark:bg-[#2F7A5D] text-white';
                    } else if (isSelected && !isCorrect) {
                      optionClass =
                        'border-red-600 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/40 dark:text-red-200';
                      letterClass = 'bg-red-600 text-white';
                    } else {
                      optionClass =
                        'border-[#EAEEEC] dark:border-[#1A2620] bg-white dark:bg-[#0B120F]/60 text-[#8C9690] dark:text-[#5C6660]';
                    }
                  } else if (isSelected) {
                    optionClass =
                      'border-[#0F3D2E] bg-[#0F3D2E]/5 text-[#0F3D2E] dark:border-[#2F7A5D] dark:bg-[#1A4D3A]/30 dark:text-[#6EE7B7]';
                    letterClass = 'bg-[#0F3D2E] dark:bg-[#2F7A5D] text-white';
                  }

                  return (
                    <button
                      key={key}
                      onClick={() => onSelectAnswer(question.id, key)}
                      className={`w-full p-3 rounded-lg border text-left flex items-start gap-3 transition-colors cursor-pointer ${optionClass}`}
                    >
                      <span
                        className={`w-6 h-6 shrink-0 rounded font-mono text-xs font-bold uppercase flex items-center justify-center ${letterClass}`}
                      >
                        {key}
                      </span>
                      <span className="text-sm leading-snug">{question.options[key]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={() => {
          onFinish();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="w-full py-3.5 rounded-lg bg-[#0F3D2E] hover:bg-[#16523E] dark:bg-[#1A4D3A] dark:hover:bg-[#22634B] text-white text-sm font-semibold transition-colors cursor-pointer"
      >
        Nəticəni Gör ({answeredCount} / {questions.length})
      </button>
    </div>
  );
}