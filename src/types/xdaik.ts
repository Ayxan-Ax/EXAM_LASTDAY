export interface XdaikQuestion {
  id: string;
  section: string;
  topic: string;
  type: 'text' | 'choice' | 'multiple_choice';
  question: string;
  options?: string | string[];
  correct_answer: string | string[];
  explanation?: string;
}

export interface XdaikDataset {
  title: string;
  questions: XdaikQuestion[];
}