// All end-of-lesson quizzes, keyed by lesson id (the lesson's file name without .md).
import s1 from './stage1.js';
import s1more from './stage1-more.js';
import s2 from './stage2.js';
import s345 from './stage345.js';
import s6 from './stage6.js';
import s789 from './stage789.js';
import s1011 from './stage1011.js';

// Stage 1 quizzes: the five original questions plus three more per lesson.
const s1all = Object.fromEntries(Object.entries(s1).map(([id, qs]) => [id, [...qs, ...(s1more[id] || [])]]));

export const quizzes = { ...s1all, ...s2, ...s345, ...s6, ...s789, ...s1011 };
