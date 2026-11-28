// Search index for Arivu, the helper robot. Built at deploy time from the
// lessons, the interactive courses in public/labs/ and the glossary.
import { getCollection } from 'astro:content';
import fs from 'node:fs';
import path from 'node:path';
import { terms } from '../data/glossary.js';
import { labs } from '../data/labs.js';

const strip = (h: string) =>
  h.replace(/<[^>]+>/g, ' ').replace(/\\\(|\\\)/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
   .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, ' ').trim();

const mdText = (md: string) =>
  md.replace(/```[\s\S]*?```/g, ' ').replace(/\$\$[\s\S]*?\$\$/g, ' ').replace(/\$[^$\n]*\$/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*[|>#-]+/gm, ' ').replace(/[*_`|]/g, ' ').replace(/\s+/g, ' ').trim();

export async function GET() {
  const lessons = (await getCollection('lessons', ({ data }) => !data.draft))
    .sort((a, b) => a.data.stage - b.data.stage || a.data.number - b.data.number)
    .map((l) => ({
      t: l.data.title,
      u: `/learn/${l.id}/`,
      d: l.data.description,
      n: `${l.data.stage}.${l.data.number}`,
      h: [...(l.body ?? '').matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => mdText(m[1])).slice(0, 40),
      x: mdText(l.body ?? '').slice(0, 5000),
    }));

  const courses = labs.map((lab) => {
    const file = path.join(process.cwd(), 'public', lab.href.replace(/^\//, ''));
    let ch: { id: string; t: string; h: string[] }[] = [];
    try {
      const html = fs.readFileSync(file, 'utf8');
      const secs = [...html.matchAll(/<section class="chapter" id="([a-z]+\d+)" data-short="([^"]*)"/g)];
      ch = secs.map((m, i) => {
        const end = i + 1 < secs.length ? secs[i + 1].index! : html.indexOf('<script', m.index!);
        const body = html.slice(m.index!, end);
        const h = [...body.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((x) => strip(x[1])).filter(Boolean).slice(0, 14);
        return { id: m[1], t: strip(m[2]), h };
      });
    } catch { /* course file missing: list the course without chapters */ }
    return { t: lab.title, u: lab.href, d: lab.summary, ch };
  });

  const glossary = terms.map((t) => ({ t: t.term, m: t.meaning, u: t.link ?? '/glossary/' }));

  return new Response(JSON.stringify({ v: 1, lessons, courses, glossary }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
