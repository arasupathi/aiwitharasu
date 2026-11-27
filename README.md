# AI with Arasu

Source for https://aiwitharasu.com, a free site for learning AI from zero.
Built with Astro and published by GitHub Pages.

## Run it on your Mac

```bash
npm install
npm run dev
```

Open the address it prints (normally http://localhost:4321).

## Add a lesson

1. Copy `src/content/lessons/01-basics-of-ai.md` to a new file, for example
   `src/content/lessons/02-python-basics.md`.
2. Edit the block at the top:
   - `title` and `description`: shown on the page and in search results
   - `stage`: which roadmap stage it belongs to (1 to 6)
   - `number`: its position inside that stage (1, 2, 3 ...); stage 3, number 2 shows as Lesson 3.2
   - `date`: the publish date, as YYYY-MM-DD
   - `draft: true`: add this line to hide a lesson until it is ready
3. Write the lesson below that block in Markdown. For maths, put a formula between `$$` lines.
4. Publish:

```bash
git add .
git commit -m "Add lesson 02"
git push
```

## Where things live

| To change | Edit |
|---|---|
| Lessons | `src/content/lessons/` |
| Roadmap stages | `src/data/roadmap.js` |
| Glossary terms | `src/pages/glossary.astro` |
| Labs list | `src/pages/labs.astro` (lab HTML files go in `public/labs/`) |
| Colours and fonts | `src/styles/global.css` (the block at the top) |
| Header, footer, page title | `src/layouts/Base.astro` |
| Home page | `src/pages/index.astro` |
| Domain | `public/CNAME` and `astro.config.mjs` |
