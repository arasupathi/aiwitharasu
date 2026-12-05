// One place that joins the curriculum, the lesson files, the quizzes and the courses,
// so the home, Learn, stage and lesson pages all show the same numbers.
import { getCollection } from 'astro:content';
import fs from 'node:fs';
import path from 'node:path';
import { curriculum } from '../data/curriculum.js';
import { stages as roadmap } from '../data/roadmap.js';
import { labs } from '../data/labs.js';
import { quizzes } from '../data/quizzes/index.js';

export const stageColours = ['#FF7A6B', '#FFC94D', '#4DA8FF', '#3DD6A0', '#A98BFF', '#FF8FC7', '#FF9F45', '#38D4E0', '#8FD14F', '#F2709C', '#6C8CFF'];

export const minutesOf = (l) => Math.max(1, Math.round(((l.body ?? '').split(/\s+/).filter(Boolean).length) / 200));

export function chapterCount(href) {
  try {
    const html = fs.readFileSync(path.join(process.cwd(), 'public', href.replace(/^\//, '')), 'utf8');
    return (html.match(/<section class="chapter" id="[a-z]+\d+"/g) || []).length;
  } catch { return 0; }
}

export function lessonInfo(l) {
  const body = l.body ?? '';
  return {
    id: l.id,
    title: l.data.title,
    description: l.data.description,
    label: `${l.data.stage}.${String(l.data.number).padStart(2, '0')}`,
    short: `${l.data.stage}.${l.data.number}`,
    minutes: minutesOf(l),
    quiz: (quizzes[l.id] || []).length,
    code: /```python/.test(body),
    anim: (body.match(/data-anim=/g) || []).length,
  };
}

export async function getCourse() {
  const all = await getCollection('lessons', ({ data }) => !data.draft);
  const byId = Object.fromEntries(all.map((l) => [l.id, l]));
  const stages = curriculum.map((c) => {
    const meta = roadmap.find((s) => s.number === c.number);
    const sections = c.sections.map((s, i) => ({
      n: i + 1,
      title: s.title,
      lessons: s.lessons.filter((id) => byId[id]).map((id) => lessonInfo(byId[id])),
    }));
    const lessons = sections.flatMap((s) => s.lessons);
    return {
      number: c.number,
      short: c.short,
      title: meta?.title ?? c.short,
      summary: meta?.summary ?? '',
      outcomes: c.outcomes,
      colour: stageColours[c.number - 1],
      sections,
      lessons,
      ids: lessons.map((l) => l.id),
      minutes: lessons.reduce((n, l) => n + l.minutes, 0),
      courses: c.courses.map((k) => labs.find((x) => x.key === k)).filter(Boolean).map((x) => ({ ...x, chapters: chapterCount(x.href) })),
      practice: c.practice,
    };
  });
  const lessons = stages.flatMap((s) => s.lessons);
  const courses = labs.map((x) => ({ ...x, chapters: chapterCount(x.href) }));
  return {
    stages,
    lessons,
    courses,
    totalChapters: courses.reduce((n, c) => n + c.chapters, 0),
    quizTotal: Object.values(quizzes).reduce((n, q) => n + q.length, 0),
    byId,
  };
}

export const readingTime = (m) => (m >= 90 ? `about ${Math.round(m / 60)} hours` : `about ${m} min`);
