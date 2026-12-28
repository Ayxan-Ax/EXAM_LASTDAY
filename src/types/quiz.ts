export type IssueSeverity = 'critical' | 'changed' | 'fixed';

export interface QuestionIssue {
  severity: IssueSeverity;
  label: string;      
  note: string;        
  originalAnswer?: string;
}

export interface Question {
  id: number;
  text: string;
  options: Record<'a' | 'b' | 'c' | 'd' | 'e', string>;
  correctAnswer: 'a' | 'b' | 'c' | 'd' | 'e' | '?';
  issue?: QuestionIssue;
}

export type QuizMode = 'instant' | 'submit';

export type QuestionRange =
  | '1-50'
  | '51-100'
  | '101-150'
  | '151-200'
  | '201-250'
  | '251-300'
  | 'mistakes'
  | 'mix';