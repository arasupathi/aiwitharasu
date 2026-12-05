// All end-of-lesson quizzes, keyed by lesson id (the lesson's file name without .md).
import s1 from './stage1.js';
import s2 from './stage2.js';
import s345 from './stage345.js';
import s6 from './stage6.js';
import s789 from './stage789.js';
import s1011 from './stage1011.js';

export const quizzes = { ...s1, ...s2, ...s345, ...s6, ...s789, ...s1011 };
