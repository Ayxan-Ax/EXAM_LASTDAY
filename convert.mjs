import fs from 'fs';
import mammoth from 'mammoth';

const RAW_KEY = `
1e 2a 3a 4c 5a 6e 7b 8c 9a 10e 11b 12e 13c 14b 15d 16e 17c 18a 19e 20a
21c 22e 23e 24c 25c 26a 27b 28a 29e 30c 31d 32d 33a 34c 35c 36b 37a 38d 39e 40c
41a 42c 43c 44a 45b 46a 47c 48d 49c 50a 51e 52c 53b 54c 55a 56b 57e 58d 59a 60c
61a 62d 63a 64c 65e 66b 67d 68d 69a 70d 71b 72a 73a 74a 75c 76a 77e 78b 79a 80a
81c 82c 83e 84e 85a 86b 87e 88a 89a 90d 91a 92e 93b 94a 95a 96d 97d 98d 99a 100?
101c 102e 103b 104a 105d 106a 107e 108b 109a 110e 111c 112d 113e 114d 115e 116c 117a 118b 119c 120a
121e 122e 123a 124e 125d 126a 127d 128d 129a 130b 131d 132a 133a 134b 135d 136c 137d 138d 139b 140b
141e 142b 143d 144c 145b 146c 147b 148a 149c 150c 151b 152a 153d 154e 155b 156d 157b 158d 159d 160c
161b 162c 163b 164c 165c 166a 167a 168b 169a 170d 171d 172e 173b 174b 175a 176e 177c 178d 179e 180d
181a 182b 183b 184d 185c 186b 187a 188d 189c 190e 191b 192b 193d 194c 195a 196e 197c 198a 199c 200d
201e 202c 203a 204c 205d 206a 207d 208c 209b 210d 211a 212b 213c 214b 215b 216e 217a 218b 219d 220c
221e 222d 223e 224a 225e 226d 227b 228d 229a 230a 231d 232e 233c 234a 235e 236c 237b 238e 239d 240a
241b 242a 243d 244e 245c 246c 247e 248b 249c 250d 251e 252a 253c 254c 255e 256e 257a 258e 259b 260a
261b 262e 263c 264a 265e 266a 267a 268d 269c 270b 271a 272c 273b 274d 275b 276a 277c 278a 279d 280b
281a 282e 283d 284c 285a 286e 287b 288e 289a 290c 291b 292a 293d 294b 295c 296c 297a 298e 299d 300b
`;

const answerKey = {};
for (const item of RAW_KEY.trim().split(/\s+/)) {
  const m = item.match(/^(\d+)([a-e?])$/);
  if (m) answerKey[Number(m[1])] = m[2];
}

const ISSUES = {
  19: { severity: 'changed', label: 'Cavab dəyişdi', note: 'Əvvəl C (Praksiologiya) idi, düzgün cavab E (Aksiologiya) olmalıdır.', originalAnswer: 'c' },
  100: { severity: 'critical', label: 'Dəqiqləşdirmə tələb olunur', note: 'Əvvəl A (Anarxizmin) seçilib, lakin materialda M.F.Axundovun konkret dövlət quruluşu forması birbaşa göstərilməyib. Müəllimlə dəqiqləşdir.', originalAnswer: 'a' },
  103: { severity: 'changed', label: 'Cavab dəyişdi', note: 'Əvvəl C idi, materiala görə düzgün cavab B variantıdır.', originalAnswer: 'c' },
  109: { severity: 'changed', label: 'Cavab dəyişdi', note: 'Əvvəl E idi, düzgün cavab A variantıdır.', originalAnswer: 'e' },
  142: { severity: 'fixed', label: 'Mətn/Hərf bərpa edildi', note: 'Qeyddə variant hərfi düşməmişdi və mətn yarımçıq idi — düzgün cavab B variantıdır.' },
  162: { severity: 'changed', label: 'Cavab dəyişdi', note: 'Əvvəl E idi, idrakın subyekti həm cəmiyyəti, həm də fərdi əhatə etdiyi üçün düzgün cavab C variantıdır.', originalAnswer: 'e' },
  206: { severity: 'changed', label: 'Cavab dəyişdi', note: 'Əvvəl B (Sinerqetika) idi, dialektikaya əks olan metod A (Metafizika) variantıdır.', originalAnswer: 'b' },
  260: { severity: 'fixed', label: 'Variant təmizləndi', note: 'Qeyddə bütün variantlar qalmışdı, düzgün cavab A variantıdır.' },
  273: { severity: 'changed', label: 'Cavab dəyişdi', note: 'Əvvəl A (Nəzəri şüur) idi, materialdakı tərifə əsasən düzgün cavab B (Fərdi şüur) olmalıdır.', originalAnswer: 'a' },
  278: { severity: 'changed', label: 'Cavab dəyişdi', note: 'Əvvəl C (Nəzəri şüur) idi, düzgün cavab A (Hüquqi şüur) variantıdır.', originalAnswer: 'c' },
  279: { severity: 'fixed', label: 'Mətn yarımçıq idi', note: 'Qeyddə sualın mətni kəsilmişdi, amma seçilmiş D ("Sosial hüququ dövlət") cavabı düzgündür.' }
};

const { value: fullText } = await mammoth.extractRawText({ path: 'FELSEFE_SUALLAR.docx' });
const blocks = fullText.split(/(?:^|\n)\s*(\d{1,3})\.\s*/);
const questions = [];
const cyrillicMap = { 'а': 'a', 'в': 'b', 'с': 'c' };
const optRegex = /(?:^|\s)([A-EАВС])\)\s*/g;

for (let i = 1; i < blocks.length - 1; i += 2) {
  const qId = Number(blocks[i]);
  if (qId < 1 || qId > 300) continue;
  const body = blocks[i + 1].trim();
  const matches = [...body.matchAll(optRegex)];
  if (!matches.length) continue;

  const qText = body.slice(0, matches[0].index).replace(/\s+/g, ' ').trim();
  const options = { a: '', b: '', c: '', d: '', e: '' };

  for (let idx = 0; idx < matches.length; idx++) {
    const raw = matches[idx][1].toLowerCase();
    const letter = cyrillicMap[raw] || raw;
    const start = matches[idx].index + matches[idx][0].length;
    const end = idx + 1 < matches.length ? matches[idx + 1].index : body.length;
    if (letter in options) {
      options[letter] = body.slice(start, end).replace(/\s+/g, ' ').trim();
    }
  }

  const qObj = {
    id: qId,
    text: qText,
    options,
    correctAnswer: answerKey[qId] || '?'
  };
  if (ISSUES[qId]) qObj.issue = ISSUES[qId];
  questions.push(qObj);
}

questions.sort((a, b) => a.id - b.id);
const out = `import { Question } from '@/types/quiz';\n\nexport const felsefeQuestions: Question[] = ${JSON.stringify(questions, null, 2)};\n`;
fs.writeFileSync('src/data/felsefe.ts', out, 'utf8');
console.log(`Hazirdir! ${questions.length} sual src/data/felsefe.ts faylina yazildi.`);
