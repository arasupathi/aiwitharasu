// Knowledge base for Chitti and Nila, the site's two helper robots.
// Built at deploy time from every lesson (split into short passages with a link to the exact
// section), every interactive course chapter, the quizzes, the glossary, the learning paths
// and a few facts about the site itself. The robots search this file in the reader's browser
// (public/robot/brain.js), so nothing a reader types is sent anywhere.
import { getCollection } from 'astro:content';
import fs from 'node:fs';
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import { terms } from '../data/glossary.js';
import { labs } from '../data/labs.js';
import { quizzes } from '../data/quizzes/index.js';
import { paths } from '../data/paths.js';
import { getCourse } from '../lib/course.js';

type Passage = { k: string; u: string; t: string; h: string; x: string };

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

// Markdown -> plain text. Maths is kept as readable text where it is simple.
const mdText = (md: string) =>
  clean(
    md
      .replace(/<figure[\s\S]*?<\/figure>/g, ' ')
      .replace(/\$\$[\s\S]*?\$\$/g, ' ')
      .replace(/\$([^$\n]{1,40})\$/g, (_m, a) => a.replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}\\^_]/g, ''))
      .replace(/\$[^$\n]*\$/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/^\s*>\s?/gm, '')
      .replace(/^\s*[-*]\s+/gm, '')
      .replace(/^\s*\|?[\s:|-]{5,}\|?\s*$/gm, ' ')
      .replace(/\|/g, ' · ')
      .replace(/[*_`]/g, '')
      .replace(/<[^>]+>/g, ' ')
  ).replace(/(· )+/g, '· ').replace(/^· | ·$/g, '');

const htmlText = (h: string) =>
  clean(
    h
      .replace(/\\\[[\s\S]*?\\\]/g, ' ')
      .replace(/\\\(([^)]{1,30}?)\\\)/g, (_m, a) => a.replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}\\^_]/g, ''))
      .replace(/\\\([\s\S]*?\\\)/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;|&quot;/g, '"').replace(/&[a-z]+;/g, ' ')
  );

// Group blocks into passages of a readable size, never cutting a paragraph.
function pack(blocks: string[], max = 620) {
  const out: string[] = [];
  let cur = '';
  for (const b of blocks) {
    if (!b) continue;
    if (cur && cur.length + b.length + 1 > max) { out.push(cur); cur = ''; }
    cur = cur ? cur + ' ' + b : b;
    if (cur.length > max * 1.6) { out.push(cur.slice(0, Math.round(max * 1.6))); cur = ''; }
  }
  if (cur) out.push(cur);
  return out;
}

export async function GET() {
  const P: Passage[] = [];
  const { stages, lessons: info } = await getCourse();
  const labelOf = Object.fromEntries(info.map((l: any) => [l.id, l.label]));

  // ---- lessons ----
  const lessons = await getCollection('lessons', ({ data }) => !data.draft);
  for (const l of lessons) {
    const url = `/learn/${l.id}/`;
    const slugger = new GithubSlugger();
    const body = (l.body ?? '').replace(/```[\s\S]*?```/g, '\n\n');
    P.push({ k: 'lesson', u: url, t: l.data.title, h: '', x: clean(`${l.data.title}. ${l.data.description}`) });
    const parts = body.split(/^(#{2,3})\s+(.+)$/m);
    // parts: [intro, '##', heading, text, '##', heading, text, ...]
    const sections: { h: string; id: string; text: string }[] = [{ h: '', id: '', text: parts[0] }];
    for (let i = 1; i < parts.length; i += 3) {
      const heading = mdText(parts[i + 1]);
      sections.push({ h: heading, id: slugger.slug(parts[i + 1].replace(/[*_`]/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim()), text: parts[i + 2] ?? '' });
    }
    for (const s of sections) {
      if (/^(try it yourself|exercises|solutions|check yourself)$/i.test(s.h)) continue;
      const blocks = s.text.split(/\n\s*\n/).map(mdText).filter((b) => b.length > 25);
      for (const x of pack(blocks)) P.push({ k: 'lesson', u: s.id ? `${url}#${s.id}` : url, t: l.data.title, h: s.h, x });
    }
    for (const q of (quizzes as any)[l.id] ?? []) {
      P.push({ k: 'quiz', u: url, t: l.data.title, h: 'Quiz', x: clean(`${q.q} Answer: ${q.o[q.a]}. ${q.e}`) });
    }
  }

  // ---- interactive courses ----
  for (const lab of labs) {
    try {
      const html = fs.readFileSync(path.join(process.cwd(), 'public', lab.href.replace(/^\//, '')), 'utf8');
      const secs = [...html.matchAll(/<section class="chapter" id="([a-z]+\d+)" data-short="([^"]*)"/g)];
      secs.forEach((m, i) => {
        const end = i + 1 < secs.length ? secs[i + 1].index! : html.indexOf('<script', m.index!);
        const chunk = html.slice(m.index!, end < 0 ? undefined : end).replace(/<(script|style|svg|canvas|pre|button|details)[\s\S]*?<\/\1>/g, ' ');
        const chTitle = htmlText(m[2]).replace(/^\d+\.\s*/, '');
        const url = `${lab.href}#${m[1]}`;
        const pieces = chunk.split(/<h2[^>]*>([\s\S]*?)<\/h2>/);
        // pieces: [before first h2, h2 text, body, h2 text, body, ...]
        const take = (h: string, bodyHtml: string, max: number) => {
          const blocks = [...bodyHtml.matchAll(/<(p|li)[^>]*>([\s\S]*?)<\/\1>/g)].map((x) => htmlText(x[2])).filter((b) => b.length > 30);
          if (/^(try it|exercises?|check yourself|quiz|summary|you will learn)/i.test(h)) return;
          const packed = pack(blocks, 440).slice(0, max);
          for (const x of packed) P.push({ k: 'course', u: url, t: `${lab.title}: ${chTitle}`, h, x });
        };
        take('', pieces[0], 1);
        for (let j = 1; j < pieces.length; j += 2) take(htmlText(pieces[j]).replace(/^[A-Z]?[\d.]+\s*/, ''), pieces[j + 1] ?? '', 1);
      });
    } catch { /* course file missing */ }
  }

  // ---- glossary ----
  for (const g of terms) P.push({ k: 'term', u: g.link ?? '/glossary/', t: g.term, h: 'Glossary', x: g.meaning });

  // ---- the site itself ----
  const total = info.length;
  P.push({ k: 'site', u: '/learn/', t: 'The course', h: 'Stages', x: `The course has ${stages.length} stages and ${total} lessons. The stages are: ${stages.map((s: any) => `${s.number}. ${s.title}`).join('; ')}. Each stage builds on the one before, so start at stage 1 unless you already know the basics.` });
  for (const s of stages as any[]) {
    P.push({ k: 'site', u: `/learn/stage-${s.number}/`, t: `Stage ${s.number}: ${s.title}`, h: 'About this stage', x: clean(`Stage ${s.number} is ${s.title}. ${s.summary} It has ${s.lessons.length} lessons. By the end you will be able to: ${s.outcomes.join('; ')}.`) });
    P.push({ k: 'site', u: `/learn/stage-${s.number}/`, t: `Stage ${s.number}: ${s.title}`, h: 'Lessons in this stage', x: clean(`The lessons in stage ${s.number} (${s.short}) are: ${s.lessons.map((l: any) => `${l.label} ${l.title}`).join('; ')}.`).slice(0, 1400) });
  }
  for (const p of paths as any[]) {
    P.push({ k: 'site', u: `/paths/#${p.key}`, t: 'Learning paths', h: p.title, x: clean(`Learning path "${p.title}". ${p.who} It has ${p.steps.length} lessons, in this order: ${p.steps.map((id: string) => `${labelOf[id] ?? ''} ${info.find((l: any) => l.id === id)?.title ?? ''}`).join('; ')}.`).slice(0, 1300) });
  }
  const facts: [string, string, string, string][] = [
    ['/about/', 'About this site', 'Who made it', 'AI with Arasu is written by Arasu, who is learning AI from the beginning and publishing what he learns as short lessons. The site explains each idea in plain language, then shows it with animations, 3D figures and code.'],
    ['/learn/', 'How the lessons work', 'Lessons', 'Every lesson explains one idea in plain language. Most lessons have an animation or a 3D figure you can turn by dragging, Python code that runs in your browser when you press Run, and a five-question quiz at the end. You do not have to read the lessons in order: open any lesson and take what you need.'],
    ['/learn/', 'How the lessons work', 'Running code', 'Where does the code run? The Python code in the lessons runs inside your own browser, on your own computer or phone, using Pyodide. Nothing is installed and nothing is sent to a server. Python is downloaded the first time you press Run, which takes a few seconds, and is then cached. All the examples on one page share their variables, like a notebook. The PyTorch lesson is the exception: PyTorch cannot run in the browser, so those examples are for reading and for running on your own computer.'],
    ['/paths/', 'Learning paths', 'Where to start', 'The best way to learn AI on this site: if you are new to AI, start with Stage 1, AI basics, which needs no maths and no code. If you have never programmed, Stage 2 teaches Python from the very first line. If you only want one topic, the Learning paths page picks the lessons for a goal, such as building with language models or understanding neural networks.'],
    ['/labs/', 'Interactive courses', 'What they are', `The interactive courses are long, animated walks through one topic each, with quizzes and worked examples: ${labs.map((x: any) => x.title).join(', ')}. Take them in any order after reading the lessons of the matching stage.`],
    ['/practice/', 'Practice', 'Playgrounds and projects', 'The Practice page has small playgrounds that run in the browser, such as seeing how text becomes tokens, fitting a line with gradient descent and drawing a digit for a neural network to read, plus build-it-yourself projects and a weekly Python challenge with tests.'],
    ['/glossary/', 'Glossary', 'What it is', `The glossary explains ${terms.length} AI terms in one or two plain sentences each, with a search box and a link to the lesson that covers each term.`],
    ['/', 'Chitti and Nila', 'The helper robots', 'Chitti and Nila are the two helper robots on this site. Chitti is Arasu\'s agent and Nila is the practice coach. Both answer questions from what is written on this site, by searching the lessons, courses, quizzes and glossary in your browser. They are not large language models, so they cannot answer questions about things the site does not cover, and nothing you type is sent to a server.'],
  ];
  for (const [u, t, h, x] of facts) P.push({ k: 'site', u, t, h, x });

  return new Response(JSON.stringify({ v: 2, p: P }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
