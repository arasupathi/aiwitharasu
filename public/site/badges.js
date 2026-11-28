/* Badges and streaks for aiwitharasu.com. Everything is worked out from what this browser has saved:
   aiwa:done (lessons), aiwa:quiz (quiz scores), aiwa:days (learning days), course chapter ticks,
   aiwa:play (playgrounds tried), aiwa:projects (projects finished), aiwa:challenge, aiwa:news.
   window.aiwaBadges.check() shows a toast for any badge earned since the last check. */
(function () {
  'use strict';
  function get(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* blocked */ } }
  var COURSE_KEYS = ['mth', 'lra', 'lgr', 'tea', 'knb', 'svm', 'uns', 'tsa', 'nn', 'seq'];
  var STAGE_NAMES = { 1: 'AI basics', 2: 'Python', 3: 'Maths', 4: 'Machine learning', 5: 'Deep learning', 6: 'LLMs and agents' };

  var indexPromise = null;
  function lessonIndex() {
    if (!indexPromise) indexPromise = fetch('/robot-index.json', { credentials: 'omit' }).then(function (r) { return r.json(); })
      .then(function (ix) { return ix.lessons.map(function (l) { return { id: l.u.replace(/^\/learn\/|\/$/g, ''), stage: +l.n.split('.')[0], title: l.t, u: l.u, n: l.n }; }); })
      .catch(function () { indexPromise = null; return []; });
    return indexPromise;
  }

  function dayKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function streaks(days) {
    var set_ = {}; days.forEach(function (d) { set_[d] = 1; });
    var best = 0, run = 0, sorted = days.slice().sort();
    var prev = null;
    sorted.forEach(function (d) {
      var t = new Date(d + 'T12:00:00');
      if (prev && Math.round((t - prev) / 864e5) === 1) run++; else run = 1;
      best = Math.max(best, run); prev = t;
    });
    var cur = 0, x = new Date();
    if (!set_[dayKey(x)]) x.setDate(x.getDate() - 1);           // today not counted yet: streak can continue from yesterday
    while (set_[dayKey(x)]) { cur++; x.setDate(x.getDate() - 1); }
    return { current: cur, best: best };
  }

  function stats(lessons) {
    var done = get('aiwa:done', {}), quiz = get('aiwa:quiz', {}), days = get('aiwa:days', []);
    var passed = Object.keys(quiz).filter(function (k) { return quiz[k].best >= Math.ceil(quiz[k].total * 0.8); });
    var perfect = Object.keys(quiz).filter(function (k) { return quiz[k].best === quiz[k].total; });
    var chapters = 0;
    COURSE_KEYS.forEach(function (k) { var a = get(k + ':done', []); if (Array.isArray(a)) chapters += a.length; });
    var stages = {};
    lessons.forEach(function (l) {
      var s = stages[l.stage] || (stages[l.stage] = { total: 0, done: 0, ids: [] });
      s.total++; s.ids.push(l.id); if (done[l.id]) s.done++;
    });
    var lessonsDone = lessons.filter(function (l) { return done[l.id]; }).length;
    return {
      lessonsDone: lessonsDone, lessonsTotal: lessons.length, passed: passed.length, perfect: perfect.length,
      streak: streaks(days), days: days, chapters: chapters, stages: stages,
      play: Object.keys(get('aiwa:play', {})).length, projects: Object.keys(get('aiwa:projects', {})).length,
      challenge: Object.keys(get('aiwa:challenge', {})).length, news: Object.keys(get('aiwa:news', {})).length,
    };
  }

  function badgeList(s) {
    var b = [
      { id: 'first-lesson', icon: '🌱', name: 'First step', how: 'Complete your first lesson', got: s.lessonsDone >= 1 },
      { id: 'five-lessons', icon: '🚶', name: 'Getting going', how: 'Complete 5 lessons', got: s.lessonsDone >= 5 },
      { id: 'twenty-lessons', icon: '🏃', name: 'Dedicated learner', how: 'Complete 20 lessons', got: s.lessonsDone >= 20 },
      { id: 'half-way', icon: '⛰️', name: 'Half way up', how: 'Complete half of all lessons', got: s.lessonsTotal > 0 && s.lessonsDone >= s.lessonsTotal / 2 },
      { id: 'all-lessons', icon: '🏔️', name: 'Summit', how: 'Complete every lesson on the site', got: s.lessonsTotal > 0 && s.lessonsDone >= s.lessonsTotal },
      { id: 'quiz-1', icon: '✅', name: 'Quiz passed', how: 'Pass your first lesson quiz', got: s.passed >= 1 },
      { id: 'quiz-10', icon: '🧠', name: 'Quiz whiz', how: 'Pass 10 lesson quizzes', got: s.passed >= 10 },
      { id: 'quiz-perfect', icon: '💯', name: 'Perfect score', how: 'Get every question right in a quiz', got: s.perfect >= 1 },
      { id: 'streak-3', icon: '🔥', name: '3-day streak', how: 'Learn on 3 days in a row', got: s.streak.best >= 3 },
      { id: 'streak-7', icon: '⚡', name: '7-day streak', how: 'Learn on 7 days in a row', got: s.streak.best >= 7 },
      { id: 'streak-30', icon: '🌟', name: '30-day streak', how: 'Learn on 30 days in a row', got: s.streak.best >= 30 },
      { id: 'lab-5', icon: '🧪', name: 'Lab explorer', how: 'Finish 5 chapters in the Labs courses', got: s.chapters >= 5 },
      { id: 'lab-50', icon: '🔬', name: 'Lab regular', how: 'Finish 50 chapters in the Labs courses', got: s.chapters >= 50 },
      { id: 'play-all', icon: '🎮', name: 'Tinkerer', how: 'Try all three playgrounds', got: s.play >= 3 },
      { id: 'project-1', icon: '🛠️', name: 'Builder', how: 'Finish a build-it-yourself project', got: s.projects >= 1 },
      { id: 'project-4', icon: '🏗️', name: 'Master builder', how: 'Finish all four projects', got: s.projects >= 4 },
      { id: 'challenge-1', icon: '🏆', name: 'Challenger', how: 'Solve a weekly coding challenge', got: s.challenge >= 1 },
      { id: 'news-1', icon: '📰', name: 'In the loop', how: 'Read an "AI this week" post', got: s.news >= 1 },
    ];
    Object.keys(STAGE_NAMES).forEach(function (n) {
      var st = s.stages[n];
      b.push({ id: 'stage-' + n, icon: ['', '🎓', '🐍', '📐', '📊', '🧬', '🤖'][n], name: 'Stage ' + n + ': ' + STAGE_NAMES[n], how: 'Complete every lesson in Stage ' + n, got: !!(st && st.total && st.done >= st.total), stage: +n });
    });
    return b;
  }

  function compute() { return lessonIndex().then(function (lessons) { var s = stats(lessons); return { stats: s, badges: badgeList(s), lessons: lessons }; }); }

  function check() {
    return compute().then(function (r) {
      var seen = get('aiwa:badges', null);
      var earned = r.badges.filter(function (b) { return b.got; }).map(function (b) { return b.id; });
      if (seen === null) { set('aiwa:badges', earned); return r; }      // first run: don't flood with old badges
      var fresh = r.badges.filter(function (b) { return b.got && seen.indexOf(b.id) < 0; });
      if (fresh.length) {
        set('aiwa:badges', earned);
        fresh.slice(0, 2).forEach(function (b, i) {
          setTimeout(function () { if (window.aiwaToast) window.aiwaToast(b.icon + ' New badge: ' + b.name, b.how + '.'); }, 400 + i * 6500);
        });
      }
      return r;
    });
  }

  window.aiwaBadges = { compute: compute, check: check, streaks: streaks, dayKey: dayKey, STAGE_NAMES: STAGE_NAMES };
  // check once per page, a moment after load, and whenever a lesson is marked complete
  setTimeout(check, 50);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-progress-toggle]')) setTimeout(check, 300); });
})();
