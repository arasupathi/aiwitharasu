/* Chitti, Arasu's agent on aiwitharasu.com (file name kept as arivu.js).
   Runs entirely in the visitor's browser: no AI service, no tracking, nothing sent anywhere.
   It chats casually, quizzes, shares facts and searches this site's lessons and courses
   (from /robot-index.json, built at deploy time).

   Timing (gentle): first hello after 45 seconds on the page, then only when the reader
   finishes a chapter or has been idle for 2 minutes. At most 4 pop-ups per visit,
   at least 60 seconds apart, never while the chat is open, and never again after
   "Don't pop up again". */
(function () {
  'use strict';
  if (window.__arivu) return;
  window.__arivu = true;

  var NAME = 'Chitti';                // rename the robot here
  var ROLE = 'Arasu\'s agent';        // how the robot introduces itself
  var FIRST_HELLO_MS = 45000;
  var IDLE_MS = 120000;
  var MAX_POPS = 4;
  var MIN_GAP_MS = 60000;
  var INDEX_URL = '/robot-index.json';
  if (/[?&]arivu-fast\b/.test(location.search)) { FIRST_HELLO_MS = 3000; IDLE_MS = 9000; MIN_GAP_MS = 2000; } // for testing only

  /* ---------- small helpers ---------- */
  var store = {
    get: function (area, k) { try { return window[area].getItem('arivu-' + k); } catch (e) { return null; } },
    set: function (area, k, v) { try { window[area].setItem('arivu-' + k, v); } catch (e) { /* storage blocked */ } },
  };
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function now() { return Date.now(); }
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- where are we? ---------- */
  var path = location.pathname;
  var labMatch = path.match(/^\/labs\/([a-z0-9-]+)\.html$/);
  var COURSE_NAMES = {
    'mathematics': 'Mathematics', 'linear-regression': 'Linear Regression', 'logistic-regression': 'Logistic Regression',
    'tree-ensembles': 'Tree Ensembles', 'knn-naive-bayes': 'k-NN and Naive Bayes', 'support-vector-machines': 'Support Vector Machines',
    'unsupervised-learning': 'Unsupervised Learning', 'time-series': 'Time Series', 'neural-networks': 'Neural Networks',
    'sequence-models': 'Sequence Models',
  };
  var course = labMatch ? labMatch[1] : null;
  var pyLesson = /^\/learn\/python-/.test(path);
  var isLesson = /^\/learn\/[^/]+\/$/.test(path);
  function currentChapter() {
    if (!course) return null;
    var s = document.querySelector('section.chapter:not([hidden])');
    return s ? { id: s.id, title: (s.getAttribute('data-short') || '').replace(/^\d+\.\s*/, ''), el: s } : null;
  }
  function pageTitle() {
    if (course) { var c = currentChapter(); return (COURSE_NAMES[course] || 'Course') + (c && c.id !== 'ch00' ? ': ' + c.title : ''); }
    var h = document.querySelector('main h1');
    return h ? h.textContent.trim() : document.title;
  }
  function userName() { return store.get('localStorage', 'name'); }

  /* ---------- content ---------- */
  var FACTS = [
    'The word "robot" comes from the Czech word "robota", meaning forced labour. It first appeared in Karel Čapek\'s 1920 play R.U.R.',
    'The name "artificial intelligence" comes from a proposal for a summer workshop at Dartmouth College in 1956.',
    'Frank Rosenblatt built the perceptron, one of the first neural networks, in 1958. It learned to tell simple shapes apart.',
    'Backpropagation became famous in 1986, when Rumelhart, Hinton and Williams showed it could train networks with hidden layers.',
    'IBM\'s Deep Blue beat world chess champion Garry Kasparov in a six-game match in 1997.',
    'In 2016 DeepMind\'s AlphaGo beat Lee Sedol 4 games to 1 at Go, a game with more possible positions than there are atoms in the observable universe.',
    'The transformer, the design behind modern chatbots, was introduced in a 2017 paper called "Attention Is All You Need".',
    'The least-squares method behind linear regression was published by Legendre in 1805. Gauss said he had been using it since 1795.',
    'Bayes\' theorem is named after Thomas Bayes. His essay on it was published in 1763, two years after he died.',
    'In 2012 a neural network called AlexNet won the ImageNet challenge by a wide margin. That result started the deep-learning boom.',
    'Alan Turing proposed the "imitation game", now called the Turing test, in a 1950 paper.',
    'k-means clustering was first described by Stuart Lloyd at Bell Labs in 1957, but his paper was only published in 1982.',
  ];
  var JOKES = [
    'Why did the neural network go to therapy? It had too many hidden layers.',
    'I tried to tell an overfitted joke. It only made sense to the training data.',
    'My learning rate is like my coffee. Too high and I overshoot, too low and I never get anywhere.',
    'Why is gradient descent so calm? It always knows which way is down.',
    'A model walks into a bar. The bartender asks what it will have. The model says: "Whatever most people had."',
    'I asked a decision tree for advice. It said: "It depends."',
    'Why did the k-means cluster feel lonely? Its centre kept moving away.',
    'I don\'t get bored. I just reset my attention weights.',
  ];
  var QUIZ = [
    { tag: 'python', q: 'What does print(type(3.0)) show?', o: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'number'>"], a: 1, e: 'Any number written with a decimal point is a float, even 3.0.' },
    { tag: 'python', q: 'What is the result of 7 // 2 in Python?', o: ['3.5', '3', '4', '1'], a: 1, e: '// is floor division: it divides and drops the fraction. 7 / 2 would give 3.5, and 7 % 2 gives the remainder, 1.' },
    { tag: 'python', q: 'nums = [10, 20, 30]. What is nums[-1]?', o: ['10', '30', 'An error', '-1'], a: 1, e: 'Negative indexes count from the end, so -1 is the last item.' },
    { tag: 'python', q: 'Which of these can you NOT change after creating it?', o: ['A list', 'A tuple', 'A dictionary', 'A set'], a: 1, e: 'Tuples are immutable. Lists, dictionaries and sets can be changed in place.' },
    { tag: 'python', q: 'What does range(3) produce when you loop over it?', o: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3', '3'], a: 1, e: 'range(n) starts at 0 and stops before n.' },
    { tag: 'python', q: 'A function has no return statement. What does calling it give back?', o: ['0', 'None', 'An empty string', 'An error'], a: 1, e: 'Every function returns something. Without return, Python returns None.' },
    { tag: 'python', q: 'Which block always runs, whether an exception happened or not?', o: ['except', 'finally', 'else', 'raise'], a: 1, e: 'finally runs in every case, which makes it the place for clean-up such as closing a file.' },
    { tag: 'python', q: 'What does [x * 2 for x in range(3)] create?', o: ['[2, 4, 6]', '[0, 2, 4]', '[0, 1, 2]', '(0, 2, 4)'], a: 1, e: 'A list comprehension: for x = 0, 1, 2 it collects x * 2.' },
    { tag: 'python', q: 'Why use a virtual environment?', o: ['To make Python run faster', 'To keep each project\'s packages separate', 'To write code without errors', 'To run Python in a browser'], a: 1, e: 'Each project gets its own installed packages, so upgrading one project cannot break another.' },
    { tag: 'python', q: 'In a class, what is self?', o: ['A Python keyword for the class', 'The object the method is being called on', 'A global variable', 'The parent class'], a: 1, e: 'Python passes the object itself as the first argument to every normal method, and by convention we call it self.' },
    { tag: 'linear-regression', q: 'In least squares, what do we make as small as possible?', o: ['The sum of the residuals', 'The sum of the squared residuals', 'The largest residual', 'The number of features'], a: 1, e: 'Plain residuals can cancel out (+5 and -5 add to 0), so we square them first. The best line has the smallest total of squared residuals.' },
    { tag: 'linear-regression', q: 'A model has R² = 0.80. What does that mean?', o: ['80% of predictions are exactly right', 'The model explains 80% of the variation in y', 'The error is 20 units', 'The slope is 0.8'], a: 1, e: 'R² is the share of the variation in the target that the model accounts for.' },
    { tag: 'logistic-regression', q: 'What does logistic regression output?', o: ['A category name only', 'A probability between 0 and 1', 'Any number from minus to plus infinity', 'A cluster number'], a: 1, e: 'It passes a weighted sum through the sigmoid function, which squashes it into 0 to 1.' },
    { tag: 'logistic-regression', q: 'What is the sigmoid of 0?', o: ['0', '0.5', '1', 'Undefined'], a: 1, e: 'sigmoid(0) = 1 / (1 + e⁰) = 1 / 2 = 0.5.' },
    { tag: 'tree-ensembles', q: 'How does a random forest reduce overfitting compared with one deep tree?', o: ['It uses one very deep tree', 'It averages many trees trained on random samples and random feature subsets', 'It removes half the data', 'It only uses linear models'], a: 1, e: 'Averaging many different, partly independent trees cancels out much of their individual noise (variance).' },
    { tag: 'tree-ensembles', q: 'How does gradient boosting build its trees?', o: ['All at once, independently', 'One after another, each fixing the errors of the previous ones', 'Randomly, then picks the best', 'It builds only one tree'], a: 1, e: 'Each new tree is fitted to what the ensemble so far still gets wrong.' },
    { tag: 'knn-naive-bayes', q: 'Why should you scale features before using k-NN?', o: ['It makes the code faster', 'Otherwise features with large numbers dominate the distance', 'k-NN only works on values between 0 and 1', 'Scaling adds more neighbours'], a: 1, e: 'k-NN measures distance. Salary in lakhs would swamp age in years unless both are put on a similar scale.' },
    { tag: 'knn-naive-bayes', q: 'Why is Naive Bayes called "naive"?', o: ['It is very simple to code', 'It assumes features are independent of each other given the class', 'It ignores the class', 'It was the first algorithm'], a: 1, e: 'That independence assumption is rarely exactly true, yet the method often works well anyway.' },
    { tag: 'support-vector-machines', q: 'What are support vectors?', o: ['All the training points', 'The points on or inside the margin that fix the boundary', 'The model\'s weights', 'Points far from the boundary'], a: 1, e: 'Move any other point a little and nothing changes. Move a support vector and the boundary moves.' },
    { tag: 'support-vector-machines', q: 'What does the kernel trick let an SVM do?', o: ['Train without data', 'Draw curved boundaries without building the high-dimensional features', 'Skip the margin', 'Use fewer classes'], a: 1, e: 'A kernel computes similarity as if the data were mapped to a richer space, without computing that mapping.' },
    { tag: 'unsupervised-learning', q: 'What must you choose before running k-means?', o: ['The labels', 'The number of clusters, k', 'The learning rate', 'The number of layers'], a: 1, e: 'k-means needs k up front. Tools like the elbow plot and silhouette score help choose it.' },
    { tag: 'unsupervised-learning', q: 'What does PCA look for?', o: ['The rarest points', 'The directions that capture the most variation', 'The best labels', 'The shortest path'], a: 1, e: 'The first principal component is the direction along which the data spreads out the most.' },
    { tag: 'time-series', q: 'Why shouldn\'t you randomly shuffle a time series into train and test sets?', o: ['It is too slow', 'The model would learn from the future to predict the past', 'Shuffling deletes seasonality', 'Test sets must be small'], a: 1, e: 'For forecasting, train on earlier data and test on later data, just as it will be used.' },
    { tag: 'time-series', q: 'What is seasonality?', o: ['A one-time spike', 'A pattern that repeats at a fixed period, such as every week', 'A slow upward trend', 'Random noise'], a: 1, e: 'Weekly or yearly patterns that repeat at a known period are seasonality.' },
    { tag: 'neural-networks', q: 'What does backpropagation compute?', o: ['The final prediction', 'How much each weight contributed to the error (the gradients)', 'The best architecture', 'The training data'], a: 1, e: 'It applies the chain rule backwards through the network to get every weight\'s gradient.' },
    { tag: 'neural-networks', q: 'What is ReLU(-3)?', o: ['-3', '0', '3', '1'], a: 1, e: 'ReLU(x) = max(0, x), so any negative input becomes 0.' },
    { tag: 'sequence-models', q: 'What does self-attention let each word do?', o: ['Ignore the other words', 'Look at every other word and decide how much each one matters', 'Only see the previous word', 'Translate itself'], a: 1, e: 'Each token builds its new representation as a weighted mix of all the tokens, with weights it learns.' },
    { tag: 'sequence-models', q: 'What problem do LSTM gates mainly help with?', o: ['Images that are too large', 'Remembering information over long sequences', 'Choosing k', 'Scaling features'], a: 1, e: 'Plain RNNs forget quickly because their gradients fade. LSTM gates control what to keep and what to forget.' },
    { tag: 'mathematics', q: 'What is the derivative of x²?', o: ['x', '2x', 'x³ / 3', '2'], a: 1, e: 'Power rule: bring the 2 down and reduce the power by one, giving 2x.' },
    { tag: 'mathematics', q: 'A 3 × 2 matrix times a vector of length 2 gives what?', o: ['A 2 × 3 matrix', 'A vector of length 3', 'A single number', 'It is not allowed'], a: 1, e: 'Each of the 3 rows meets the 2-long vector and produces one number, so the result has 3 numbers.' },
    { tag: 'mathematics', q: 'Two fair coins are tossed. What is the probability of two heads?', o: ['1/2', '1/4', '1/3', '3/4'], a: 1, e: '1/2 × 1/2 = 1/4. The four outcomes are HH, HT, TH and TT.' },
    { tag: 'general', q: 'What is overfitting?', o: ['A model that is too simple', 'A model that learns the noise in its training data and does badly on new data', 'A model with too little data to start', 'A model that runs too slowly'], a: 1, e: 'It looks great in training and disappoints on new data. Simpler models, more data and regularisation help.' },
    { tag: 'general', q: 'Which of these is supervised learning?', o: ['Grouping customers without labels', 'Predicting house prices from examples with known prices', 'Compressing images', 'Finding unusual points with no labels'], a: 1, e: 'Supervised learning learns from examples that come with the right answer.' },
    { tag: 'general', q: 'What does LLM stand for?', o: ['Linear learning machine', 'Large language model', 'Low-level memory', 'Logistic linear model'], a: 1, e: 'A large language model is trained on huge amounts of text to predict the next token.' },
  ];

  /* ---------- build the DOM ---------- */
  var ROBOT_SVG =
    '<svg viewBox="0 0 120 160" aria-hidden="true" focusable="false">' +
    '<defs><radialGradient id="avEyeGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#C9F6FF"/><stop offset=".6" stop-color="#4FD8F5"/><stop offset="1" stop-color="#1FA9D6"/></radialGradient>' +
    '<linearGradient id="avShell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCE2EB"/></linearGradient></defs>' +
    '<g class="av-body-group">' +
    '<line x1="60" y1="8" x2="60" y2="22" stroke="#2A3850" stroke-width="3" stroke-linecap="round"/>' +
    '<circle class="av-antenna-light" cx="60" cy="7" r="5" fill="#FF8A4C"/>' +
    '<rect x="11" y="42" width="10" height="22" rx="5" fill="#2A3850"/><rect x="99" y="42" width="10" height="22" rx="5" fill="#2A3850"/>' +
    '<rect x="18" y="20" width="84" height="66" rx="28" fill="url(#avShell)" stroke="#2A3850" stroke-width="2.5"/>' +
    '<rect x="28" y="36" width="64" height="34" rx="17" fill="#101B2C"/>' +
    '<ellipse class="av-eye" cx="46" cy="52" rx="7" ry="8" fill="url(#avEyeGlow)"/>' +
    '<ellipse class="av-eye" cx="74" cy="52" rx="7" ry="8" fill="url(#avEyeGlow)"/>' +
    '<rect class="av-mouth" x="53" y="62" width="14" height="4" rx="2" fill="#4FD8F5"/>' +
    '<circle cx="31" cy="76" r="3" fill="#FFB48A" opacity=".8"/><circle cx="89" cy="76" r="3" fill="#FFB48A" opacity=".8"/>' +
    '<rect x="52" y="86" width="16" height="8" rx="3" fill="#2A3850"/>' +
    '<g class="av-arm-l"><rect x="14" y="98" width="14" height="34" rx="7" fill="url(#avShell)" stroke="#2A3850" stroke-width="2.5"/></g>' +
    '<g class="av-arm-r"><rect x="92" y="98" width="14" height="34" rx="7" fill="url(#avShell)" stroke="#2A3850" stroke-width="2.5"/></g>' +
    '<rect x="30" y="92" width="60" height="44" rx="16" fill="url(#avShell)" stroke="#2A3850" stroke-width="2.5"/>' +
    '<circle cx="60" cy="113" r="11" fill="#101B2C"/>' +
    '<text x="60" y="117.5" text-anchor="middle" font-family="Sora, system-ui, sans-serif" font-size="11" font-weight="700" fill="#FF9D6B">ai</text>' +
    '<g class="av-leg-l"><rect x="40" y="134" width="13" height="18" rx="6" fill="#2A3850"/><rect x="36" y="148" width="20" height="8" rx="4" fill="#2A3850"/></g>' +
    '<g class="av-leg-r"><rect x="67" y="134" width="13" height="18" rx="6" fill="#2A3850"/><rect x="64" y="148" width="20" height="8" rx="4" fill="#2A3850"/></g>' +
    '</g></svg>';
  var FACE_SVG =
    '<svg viewBox="16 4 88 84" class="av-face" aria-hidden="true" focusable="false">' +
    '<line x1="60" y1="8" x2="60" y2="22" stroke="#2A3850" stroke-width="3"/><circle cx="60" cy="8" r="5" fill="#FF8A4C"/>' +
    '<rect x="18" y="20" width="84" height="66" rx="28" fill="#F4F6FA" stroke="#2A3850" stroke-width="3"/>' +
    '<rect x="28" y="36" width="64" height="34" rx="17" fill="#101B2C"/>' +
    '<ellipse cx="46" cy="52" rx="7" ry="8" fill="#4FD8F5"/><ellipse cx="74" cy="52" rx="7" ry="8" fill="#4FD8F5"/></svg>';

  var root = el('div', 'arivu');
  root.setAttribute('data-arivu', '');
  var bubble = el('div', 'arivu-bubble');
  bubble.setAttribute('role', 'status');
  var bubbleText = el('p');
  var bubbleX = el('button', 'av-x', '×');
  bubbleX.type = 'button';
  bubbleX.setAttribute('aria-label', 'Dismiss');
  var bubbleChips = el('div', 'av-chips');
  bubble.appendChild(bubbleX); bubble.appendChild(bubbleText); bubble.appendChild(bubbleChips);

  var panel = el('div', 'arivu-panel');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Chat with ' + NAME);
  var head = el('div', 'av-head');
  head.innerHTML = FACE_SVG;
  var who = el('div');
  who.appendChild(el('div', 'av-name', NAME));
  who.appendChild(el('div', 'av-role', ROLE + ' · answers from this site'));
  head.appendChild(who);
  var closeBtn = el('button', 'av-x', '×');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close chat');
  head.appendChild(closeBtn);
  var log = el('div', 'av-log');
  log.setAttribute('aria-live', 'polite');
  var chips = el('div', 'av-chips');
  var form = el('form', 'av-form');
  var input = el('input');
  input.type = 'text';
  input.placeholder = 'Ask anything from the site…';
  input.setAttribute('aria-label', 'Message ' + NAME);
  input.maxLength = 300;
  input.autocomplete = 'off';
  var send = el('button', null, 'Send');
  send.type = 'submit';
  form.appendChild(input); form.appendChild(send);
  var foot = el('div', 'av-foot');
  foot.appendChild(el('span', null, 'Runs in your browser. Nothing is sent anywhere.'));
  var quietBtn = el('button');
  quietBtn.type = 'button';
  foot.appendChild(quietBtn);
  var modeBtn = el('button', 'av-mode');
  modeBtn.type = 'button';
  foot.appendChild(modeBtn);
  panel.appendChild(head); panel.appendChild(log); panel.appendChild(chips); panel.appendChild(form); panel.appendChild(foot);

  var bot = el('button', 'arivu-bot');
  bot.type = 'button';
  bot.setAttribute('aria-label', 'Chat with ' + NAME + ', ' + ROLE);
  bot.innerHTML = ROBOT_SVG;

  var walker = el('div', 'av-walker');
  var quip = el('div', 'av-quip');
  quip.setAttribute('aria-hidden', 'true');
  walker.appendChild(quip); walker.appendChild(bot);
  root.appendChild(panel); root.appendChild(bubble); root.appendChild(walker);

  /* ---------- robot states ---------- */
  var quiet = store.get('localStorage', 'quiet') === '1';
  function setQuietLabel() { quietBtn.textContent = quiet ? 'Let ' + NAME + ' pop up again' : 'Don\'t pop up again'; root.classList.toggle('is-quiet', quiet && !root.classList.contains('is-open') && !root.classList.contains('is-out')); }
  var timers = {};
  function flash(cls, ms) {
    root.classList.add(cls);
    clearTimeout(timers[cls]);
    timers[cls] = setTimeout(function () { root.classList.remove(cls); }, ms);
  }
  function comeOut(then) {
    var wasOut = root.classList.contains('is-out');
    root.classList.remove('is-quiet');
    root.classList.add('is-out');
    if (wasOut || reduced) { flash('is-waving', 2000); if (then) then(); return; }
    flash('is-walking', 900);
    setTimeout(function () { flash('is-waving', 2000); if (then) then(); }, 900);
  }
  function goBack() {
    if (root.classList.contains('is-open')) return;
    if (walkX < 0) return;
    if (!root.classList.contains('is-out')) return;
    if (!reduced) flash('is-walking', 900);
    root.classList.remove('is-out');
    setQuietLabel();
  }

  /* ---------- walking around the page ----------
     mode 'walk': strolls along the bottom of the window now and then.
     mode 'stay': stands still where the reader left it (drag it, or type "stay"). */
  var mode = store.get('localStorage', 'mode') || 'walk';
  var homeX = mode === 'stay' ? (parseFloat(store.get('localStorage', 'x') || '0') || 0) : 0;
  var walkX = 0, walkTimer = null, walkEnd = null;
  function maxLeft() { return Math.max(0, document.documentElement.clientWidth - 150); }
  function clampX(x) { return Math.max(-maxLeft(), Math.min(0, x)); }
  function canWalk() {
    return mode === 'walk' && !reduced && !quiet && document.visibilityState === 'visible' && !dragging &&
      !root.classList.contains('is-open') && !bubble.classList.contains('is-on');
  }
  function moveTo(x, speed, done) {
    x = clampX(x);
    var dist = Math.abs(x - walkX);
    var ms = dist < 2 ? 0 : (reduced ? 0 : Math.max(450, dist / (speed || 60) * 1000));
    clearTimeout(walkEnd);
    walker.style.transitionDuration = ms + 'ms';
    if (dist >= 2) root.classList.toggle('is-facing-right', x > walkX);
    walkX = x;
    walker.style.transform = 'translateX(' + x + 'px)';
    if (ms) root.classList.add('is-strolling');
    walkEnd = setTimeout(function () { root.classList.remove('is-strolling'); if (done) done(); }, ms);
  }
  function stroll() {
    clearTimeout(walkTimer);
    walkTimer = setTimeout(stroll, 10000 + Math.random() * 14000);
    if (!canWalk()) return;
    root.classList.add('is-out');
    root.classList.remove('is-quiet');
    var target = Math.random() < .22 ? 0 : -Math.random() * maxLeft();
    moveTo(target, 55, function () {
      if (Math.random() < .35) flash('is-waving', 1600);
      if (target === 0 && Math.random() < .5) goBack();
    });
  }
  // talking happens from the home corner, so walk back first
  function comeHome() { if (walkX !== 0) moveTo(0, 700); }
  function backToSpot() {
    if (root.classList.contains('is-open') || bubble.classList.contains('is-on')) return;
    if (mode === 'stay' && homeX < 0) { root.classList.add('is-out'); moveTo(homeX, 700); }
  }
  function setModeLabel() { modeBtn.textContent = mode === 'stay' ? '🚶 Walk around' : '📍 Stay in one place'; }
  function setMode(m, x) {
    mode = m;
    store.set('localStorage', 'mode', m);
    homeX = m === 'stay' ? clampX(typeof x === 'number' ? x : walkX) : 0;
    store.set('localStorage', 'x', String(homeX));
    setModeLabel();
    if (m === 'walk') { clearTimeout(walkTimer); walkTimer = setTimeout(stroll, 2500); }
  }

  // drag the robot sideways to park it somewhere
  var dragging = false, dragStart = null, justDragged = false;
  bot.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || root.classList.contains('is-open')) return;
    dragStart = { x: e.clientX, w: walkX, id: e.pointerId };
  });
  window.addEventListener('pointermove', function (e) {
    if (!dragStart || e.pointerId !== dragStart.id) return;
    var dx = e.clientX - dragStart.x;
    if (!dragging && Math.abs(dx) < 8) return;
    if (!dragging) { dragging = true; root.classList.add('is-dragging', 'is-out'); root.classList.remove('is-quiet'); hideBubble(true); walker.style.transitionDuration = '0ms'; }
    walkX = clampX(dragStart.w + dx);
    walker.style.transform = 'translateX(' + walkX + 'px)';
  });
  window.addEventListener('pointerup', function () {
    if (!dragStart) return;
    dragStart = null;
    if (!dragging) return;
    dragging = false; justDragged = true;
    root.classList.remove('is-dragging');
    setTimeout(function () { justDragged = false; }, 60);
    setMode('stay', walkX);
    flash('is-waving', 1200);
    showQuip(pick(['I\'ll stay right here.', 'Nice spot!', 'Parked. 📍']));
  });

  // short speech above the robot, used when the two agents meet
  var quipTimer;
  function showQuip(text, ms, side) {
    quip.classList.remove('q-left', 'q-right');
    if (side) quip.classList.add('q-' + side);
    quip.textContent = text;
    quip.classList.add('is-on');
    flash('is-talking', 900);
    clearTimeout(quipTimer);
    quipTimer = setTimeout(function () { quip.classList.remove('is-on'); }, ms || 2600);
  }

  /* ---------- bubble (the robot starts a conversation) ---------- */
  var bubbleTimer;
  function say(text, options) {
    comeHome();
    bubbleText.textContent = text;
    bubbleChips.textContent = '';
    (options || []).forEach(function (o) {
      var b = el('button', 'av-chip', o.label);
      b.type = 'button';
      b.addEventListener('click', function () { hideBubble(true); openChat(o.run); });
      bubbleChips.appendChild(b);
    });
    bubble.classList.add('is-on');
    flash('is-talking', 1400);
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { hideBubble(); }, 25000);
  }
  function hideBubble(keepOut) {
    clearTimeout(bubbleTimer);
    bubble.classList.remove('is-on');
    if (!keepOut) setTimeout(function () { if (mode === 'stay' && homeX < 0) backToSpot(); else goBack(); }, 300);
  }

  /* ---------- chat panel ---------- */
  var started = false;
  function openChat(run) {
    hideBubble(true);
    comeHome();
    if (window.aiwaNila && window.aiwaNila.close) window.aiwaNila.close();
    root.classList.add('is-open', 'is-out');
    root.classList.remove('is-quiet');
    bot.setAttribute('aria-expanded', 'true');
    if (!started) { started = true; if (!run) greet(); }
    if (run) run();
    setTimeout(function () { if (window.matchMedia('(min-width: 561px)').matches) input.focus(); }, 250);
  }
  function closeChat() {
    root.classList.remove('is-open');
    bot.setAttribute('aria-expanded', 'false');
    lastPopAt = now();
    setTimeout(function () { if (mode === 'stay' && homeX < 0) backToSpot(); else goBack(); }, 400);
    bot.focus();
  }
  function scrollLog() { log.scrollTop = log.scrollHeight; }
  function addMe(text) { log.appendChild(el('div', 'av-msg me', text)); scrollLog(); }
  // parts: strings, {b: 'bold'}, {a: 'label', href: '/x'}, {hit: title, sub, href}
  function renderParts(box, parts) {
    parts.forEach(function (p) {
      if (typeof p === 'string') box.appendChild(document.createTextNode(p));
      else if (p.b) { box.appendChild(el('strong', null, p.b)); }
      else if (p.a) { var a = el('a', null, p.a); a.href = p.href; box.appendChild(a); }
      else if (p.hit) {
        var d = el('span', 'av-hit');
        var link = el('a', null, p.hit); link.href = p.href; d.appendChild(link);
        if (p.sub) d.appendChild(el('small', null, p.sub));
        box.appendChild(d);
      }
    });
  }
  var queue = Promise.resolve();
  function reply(parts, chipList) {
    if (typeof parts === 'string') parts = [parts];
    queue = queue.catch(function () {}).then(function () {
      return new Promise(function (resolve) {
        setChips([]);
        var t = el('div', 'av-msg bot typing');
        t.innerHTML = '<i></i><i></i><i></i>';
        t.setAttribute('aria-label', NAME + ' is typing');
        log.appendChild(t); scrollLog();
        root.classList.add('is-talking');
        var len = parts.reduce(function (n, p) { return n + (typeof p === 'string' ? p.length : 40); }, 0);
        setTimeout(function () {
          t.remove();
          var m = el('div', 'av-msg bot');
          renderParts(m, parts);
          log.appendChild(m); scrollLog();
          root.classList.remove('is-talking');
          if (chipList) setChips(chipList);
          resolve();
        }, reduced ? 150 : Math.min(450 + len * 6, 1500));
      });
    });
    return queue;
  }
  function setChips(list) {
    chips.textContent = '';
    (list || []).forEach(function (c) {
      var b = el('button', 'av-chip', c.label);
      b.type = 'button';
      b.addEventListener('click', function () { addMe(c.label); c.run(); });
      chips.appendChild(b);
    });
  }
  function mainChips() {
    var list = [
      { label: 'What should I learn next?', run: suggestNext },
      { label: 'Quiz me', run: startQuiz },
      { label: 'Fun fact', run: tellFact },
      { label: 'Tell me a joke', run: tellJoke },
    ];
    if (course) list.splice(1, 0, { label: 'What\'s in this course?', run: aboutCourse });
    return list.slice(0, 4);
  }

  /* ---------- conversation pieces ---------- */
  function timeGreeting() {
    var h = new Date().getHours();
    return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  }
  function greet() {
    var n = userName();
    var lead = timeGreeting() + (n ? ', ' + n : '') + '! I\'m ' + NAME + ', ' + ROLE + ' on this site.';
    reply(lead + ' Ask me about any AI idea, like "what is overfitting" or "explain attention", and I\'ll point you to the right lesson. Or pick one of these:', mainChips());
    if (!n && Math.random() < 0.5) reply('By the way, what should I call you? Just type "call me" and your name.');
  }
  function tellFact() { reply(['Did you know? ', pick(FACTS)], [{ label: 'Another fact', run: tellFact }, { label: 'Quiz me', run: startQuiz }, { label: 'Ask a question', run: askPrompt }]); }
  function tellJoke() { reply(pick(JOKES), [{ label: 'Ha! Another', run: tellJoke }, { label: 'Fun fact', run: tellFact }, { label: 'Back to learning', run: backToLearning }]); }
  function askPrompt() { reply('Go ahead, ask me anything from the site: "what is RAG?", "VAE vs GAN", "how many stages are there?"'); input.focus(); }
  function whereToStart() {
    reply(['If you\'re new, go in this order:\n1. ', { a: 'Basics of AI', href: '/learn/01-basics-of-ai/' }, ': the key terms.\n2. ', { a: 'The maths, gently', href: '/learn/maths-start-here/' }, ': only what you need.\n3. ', { a: 'Linear Regression course', href: '/labs/linear-regression.html' }, ': your first real algorithm.\n4. ', { a: 'The full roadmap', href: '/roadmap/' }, ': everything after that.'],
      [{ label: 'Show all courses', run: listCourses }, { label: 'Quiz me', run: startQuiz }]);
  }
  function listCourses() {
    loadIndex().then(function (ix) {
      var parts = ['There are ' + ix.courses.length + ' interactive courses, each with animations and quizzes:'];
      ix.courses.forEach(function (c) { parts.push({ hit: c.t, href: c.u, sub: c.ch.length ? c.ch.length + ' chapters' : '' }); });
      reply(parts, mainChips());
    }, offline);
  }
  function aboutCourse() {
    loadIndex().then(function (ix) {
      var c = ix.courses.filter(function (x) { return x.u === path; })[0];
      if (!c) return listCourses();
      reply([{ b: c.t }, ': ' + c.d + '\n\nUse the menu on the left to jump to any chapter. Want a quick question on this topic?'],
        [{ label: 'Yes, quiz me', run: startQuiz }, { label: 'Fun fact', run: tellFact }]);
    }, offline);
  }
  function backToLearning() {
    var c = currentChapter();
    if (c && c.id !== 'ch00') reply('Back to "' + c.title + '" then. I\'ll be in the corner if you need me.');
    else reply('Sure. Pick something from the menu, or ask me where a topic is covered.', mainChips());
  }
  function offline() { reply('I couldn\'t load my notes just now. Check your connection, or browse the Learn and Labs pages directly.', mainChips()); }

  /* ---------- quiz ---------- */
  var asked = [];
  function startQuiz() {
    var pool = QUIZ.filter(function (q) { return course ? q.tag === course : pyLesson ? q.tag === 'python' : true; });
    pool = pool.filter(function (q) { return asked.indexOf(q) < 0; });
    if (!pool.length) pool = QUIZ.filter(function (q) { return asked.indexOf(q) < 0; });
    if (!pool.length) { asked = []; pool = QUIZ.slice(); }
    var q = pick(pool);
    asked.push(q);
    var letters = ['A', 'B', 'C', 'D'];
    // shuffle options, remember where the answer went
    var order = q.o.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; });
    var text = q.q + '\n' + order.map(function (oi, k) { return letters[k] + '. ' + q.o[oi]; }).join('\n');
    reply(text, order.map(function (oi, k) {
      return { label: letters[k], run: function () { checkAnswer(q, oi); } };
    }));
  }
  var streak = 0;
  function checkAnswer(q, chosen) {
    var link = q.tag === 'python' ? { a: 'Learn more in the Python course', href: '/learn/python-00-start-here/' } : q.tag !== 'general' ? { a: 'Learn more in the ' + COURSE_NAMES[q.tag] + ' course', href: '/labs/' + q.tag + '.html' } : null;
    var parts;
    if (chosen === q.a) {
      streak++;
      parts = [{ b: pick(['Correct!', 'Spot on!', 'Yes, that\'s right!', 'Nailed it!']) }, (streak > 1 ? ' That\'s ' + streak + ' in a row. ' : ' ') + q.e];
    } else {
      streak = 0;
      parts = [{ b: 'Not quite.' }, ' The answer is "' + q.o[q.a] + '". ' + q.e];
    }
    if (link) { parts.push('\n'); parts.push(link); }
    reply(parts, [{ label: 'Another question', run: startQuiz }, { label: 'Fun fact', run: tellFact }, { label: 'I\'m done', run: backToLearning }]);
  }

  /* ---------- search the site ---------- */
  var indexPromise;
  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch(INDEX_URL, { credentials: 'omit' }).then(function (r) {
        if (!r.ok) throw new Error('index ' + r.status);
        return r.json();
      });
      indexPromise.catch(function () { indexPromise = null; });
    }
    return indexPromise;
  }
  var STOP = ('a an the is are was were be to of in on for and or with what whats what\'s how why when where which who whom ' +
    'do does did can could should would i me my you your it its this that these those about explain tell show define definition ' +
    'meaning mean means give please learn understand know want need some any more most there here vs versus between difference ' +
    'use used using work works working find get help much many like just also than then into from by as at so if not no').split(' ');
  var SYN = {
    nn: 'neural network', ann: 'neural network', dnn: 'neural network', mlp: 'multilayer perceptron', cnn: 'convolutional', rnn: 'recurrent',
    lstm: 'lstm long short-term memory', gru: 'gru recurrent', svm: 'support vector machine', svms: 'support vector machine',
    knn: 'nearest neighbours', 'k-nn': 'nearest neighbours', nb: 'naive bayes', pca: 'principal component', llm: 'large language model llm',
    llms: 'large language model llm', gpt: 'transformer language model', ml: 'machine learning', ai: 'artificial intelligence',
    dl: 'deep learning', xgboost: 'xgboost gradient boosting', lgbm: 'lightgbm gradient boosting', rf: 'random forest',
    ols: 'least squares', mse: 'mean squared error', relu: 'relu activation', sgd: 'stochastic gradient descent',
    arima: 'arima', tsne: 't-sne', 't-sne': 't-sne', umap: 'umap', em: 'expectation maximisation', gmm: 'gaussian mixture',
    regularization: 'regularisation', optimization: 'optimisation', neighbors: 'neighbours', neighbor: 'neighbours', normalization: 'normalisation',
    maths: 'math', mathematics: 'math',
  };
  function norm(s) { return (s || '').toLowerCase().replace(/[’']/g, '\'').replace(/[^a-z0-9²\-'+ ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function stem(w) { return w.length > 4 ? w.replace(/(ings|ing|ies|es|s|ed)$/, '') : w; }
  function tokens(q) {
    var out = [];
    norm(q).split(' ').forEach(function (w) {
      if (!w || STOP.indexOf(w) >= 0) return;
      var s = SYN[w];
      (s ? s.split(' ') : [w]).forEach(function (x) { if (x.length > 1 && STOP.indexOf(x) < 0) out.push(stem(x)); });
    });
    return out.filter(function (w, i) { return out.indexOf(w) === i; });
  }
  function countIn(hay, w) { var n = 0, i = hay.indexOf(w); while (i >= 0 && n < 6) { n++; i = hay.indexOf(w, i + w.length); } return n; }
  function prep(ix) {
    if (ix._ready) return ix;
    ix.lessons.forEach(function (l) { l._t = norm(l.t); l._h = norm(l.h.join(' | ')); l._d = norm(l.d); l._x = norm(l.x); });
    ix.courses.forEach(function (c) { c._t = norm(c.t); c._d = norm(c.d); c.ch.forEach(function (ch) { ch._t = norm(ch.t); ch._h = norm(ch.h.join(' | ')); }); });
    ix.glossary.forEach(function (g) { g._t = norm(g.t.replace(/\(.*?\)/g, ' ')); g._alias = norm((g.t.match(/\((.*?)\)/) || [])[1] || ''); });
    ix._ready = true;
    return ix;
  }
  function topicOf(q) {
    return norm(q).replace(/^(what is|what are|whats|what's|explain|define|tell me about|meaning of|how does|how do|teach me|i want to learn|show me|where can i learn|where is|do you know)\s+/, '')
      .replace(/^(a|an|the)\s+/, '').replace(/\s+(work|works|mean|means)$/, '').replace(/\?$/, '').trim();
  }
  function search(ix, q) {
    var toks = tokens(q);
    var topic = topicOf(q);
    var term = null, best = 0;
    ix.glossary.forEach(function (g) {
      var s = 0;
      if (g._t === topic || (g._alias && g._alias === topic)) s = 100;
      else if (topic.length > 3 && (g._t.indexOf(topic) === 0 || topic.indexOf(g._t) >= 0)) s = 40 + g._t.length;
      else if (toks.length && toks.every(function (w) { return g._t.indexOf(w) >= 0; })) s = 30;
      if (s > best) { best = s; term = g; }
    });
    var hits = [];
    if (toks.length) {
      ix.lessons.forEach(function (l) {
        var s = 0, hitTok = 0;
        toks.forEach(function (w) {
          var t = (l._t.indexOf(w) >= 0 ? 6 : 0) + (l._h.indexOf(w) >= 0 ? 3 : 0) + (l._d.indexOf(w) >= 0 ? 2 : 0) + countIn(l._x, w) * 0.5;
          if (t) hitTok++;
          s += t;
        });
        if (s) hits.push({ s: s * hitTok / toks.length, t: 'Lesson ' + l.n + ': ' + l.t, u: l.u, sub: l.d });
      });
      ix.courses.forEach(function (c) {
        c.ch.forEach(function (ch) {
          var s = 0, hitTok = 0;
          toks.forEach(function (w) {
            var t = (ch._t.indexOf(w) >= 0 ? 6 : 0) + Math.min(countIn(ch._h, w), 3) * 1.5 + (c._t.indexOf(w) >= 0 ? 1 : 0);
            if (t) hitTok++;
            s += t;
          });
          if (s && hitTok) hits.push({ s: s * hitTok / toks.length, t: ch.t.replace(/^S?\d+\.\s*/, ''), u: c.u + '#' + ch.id, sub: c.t + ' · chapter ' + (ch.t.match(/^S?\d+/) || [''])[0] });
        });
        var cs = 0;
        toks.forEach(function (w) { cs += (c._t.indexOf(w) >= 0 ? 5 : 0) + (c._d.indexOf(w) >= 0 ? 2 : 0); });
        if (cs) hits.push({ s: cs, t: c.t, u: c.u, sub: 'Interactive course' });
      });
    }
    hits.sort(function (a, b) { return b.s - a.s; });
    var top = hits.length ? hits[0].s : 0;
    hits = hits.filter(function (h, i) { return h.s >= Math.max(3, top * 0.45) && hits.findIndex(function (x) { return x.u === h.u; }) === i; }).slice(0, 3);
    return { term: best >= 30 ? term : null, hits: hits };
  }
  /* The shared brain (brain.js) answers from every passage on the site. It is loaded the first time
     someone asks a question. If it cannot be loaded, Chitti falls back to the simpler search below. */
  var brainPromise;
  function withBrain() {
    if (window.aiwaBrain) return Promise.resolve(window.aiwaBrain);
    if (!brainPromise) {
      brainPromise = new Promise(function (ok, fail) {
        var sc = document.createElement('script'); sc.src = '/robot/brain.js';
        sc.onload = function () { if (window.aiwaBrain) ok(window.aiwaBrain); else fail(new Error('no brain')); };
        sc.onerror = function () { fail(new Error('brain failed to load')); };
        document.head.appendChild(sc);
      });
      brainPromise.catch(function () { brainPromise = null; });
    }
    return brainPromise;
  }
  function brainChips(r) {
    var list = [];
    if (r.more) list.push({ label: 'Tell me more', run: tellMore });
    list.push({ label: 'Quiz me', run: startQuiz }, { label: 'Ask something else', run: askPrompt });
    return list;
  }
  function tellMore() {
    root.classList.add('is-thinking');
    withBrain().then(function (b) { return b.more(); }).then(function (r) { root.classList.remove('is-thinking'); reply(r.parts, brainChips(r)); },
      function () { root.classList.remove('is-thinking'); offline(); });
  }
  function answer(q) {
    root.classList.add('is-thinking');
    withBrain().then(function (b) { return b.ask(q); }).then(function (r) {
      root.classList.remove('is-thinking');
      reply(r.parts, brainChips(r));
    }, function () { root.classList.remove('is-thinking'); answerBasic(q); });
  }
  function answerBasic(q) {
    root.classList.add('is-thinking');
    loadIndex().then(function (ix) {
      root.classList.remove('is-thinking');
      var r = search(prep(ix), q);
      var parts = [];
      if (r.term) {
        parts.push({ b: r.term.t }, ': ' + r.term.m);
        var extra = r.hits.filter(function (h) { return h.u !== r.term.u; });
        var home = ix.courses.filter(function (c) { return c.u === r.term.u; })[0] || ix.lessons.filter(function (l) { return l.u === r.term.u; })[0];
        var deep = extra.filter(function (h) { return h.u.split('#')[0] === r.term.u; });
        if (deep.length) { parts.push('\nLearn it step by step:'); }
        else parts.push({ hit: home ? home.t : 'Read more', href: r.term.u, sub: home && home.ch ? 'Interactive course' : home ? 'Lesson' : '' });
        deep.concat(extra.filter(function (h) { return deep.indexOf(h) < 0; })).slice(0, 2).forEach(function (h) { parts.push({ hit: h.t, href: h.u, sub: h.sub }); });
      } else if (r.hits.length) {
        parts.push(pick(['Here\'s where this site covers that:', 'Good question. Start here:', 'These should help:']));
        r.hits.forEach(function (h) { parts.push({ hit: h.t, href: h.u, sub: h.sub }); });
      } else {
        parts.push('I couldn\'t find that in the lessons yet. I\'m a small robot without a full AI brain: I can only answer from what\'s on this site. Try a shorter phrase like "gradient descent" or "random forest", or browse the ', { a: 'glossary', href: '/glossary/' }, '.');
      }
      reply(parts, [{ label: 'Quiz me', run: startQuiz }, { label: 'Fun fact', run: tellFact }, { label: 'Where should I start?', run: whereToStart }]);
    }, function () { root.classList.remove('is-thinking'); offline(); });
  }

  /* ---------- understand a typed message ---------- */
  function handle(text) {
    var t = norm(text);
    var words = t.split(' ').length;
    var m;
    if ((m = text.match(/(?:call me|my name is|i am|i'm|im)\s+([A-Za-z஀-௿ఀ-౿][A-Za-z஀-௿ఀ-౿ .'-]{0,24})$/i)) && words <= 5 && !/\b(learning|new|beginner|bored|tired|stuck|confused|fine|good|ok|okay|done|here|back)\b/i.test(m[1])) {
      var n = m[1].trim().replace(/\s+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      store.set('localStorage', 'name', n);
      return reply('Nice to meet you, ' + n + '! I\'ll remember that on this device only. What would you like to explore?', mainChips());
    }
    var both = /\b(both|all|everyone|everybody|you two|nila and|and nila)\b/.test(t);
    if (/\b(stay|stop walking|stop moving|don't move|dont move|stand still|sit down|be still|park)\b/.test(t) && words <= 8) {
      setMode('stay', homeX < 0 ? homeX : 0);
      if (both && window.aiwaNila) window.aiwaNila.setMode('stay');
      return reply((both ? 'We\'ll both stay put. ' : 'Okay, I\'ll stay in one place. ') + 'Tip: drag me left or right to park me anywhere along the bottom. Type "walk" when you want me to stroll again.', mainChips());
    }
    if (/\b(walk|move around|roam|wander|stroll|explore the page|go for a walk)\b/.test(t) && !/random walk|walk.?forward/.test(t) && words <= 8) {
      setMode('walk');
      if (both && window.aiwaNila) window.aiwaNila.setMode('walk');
      return reply((both ? 'Off we go! ' : 'Yay, walking time! ') + 'I\'ll stroll along the bottom now and then. Say "stay" whenever you want me to stand still.', mainChips());
    }
    if (/\b(nila)\b/.test(t) && words <= 8) {
      return reply(window.aiwaNila ? 'Nila is my teammate: she\'s Arasu\'s practice coach. She looks after quizzes, playgrounds, the weekly challenge and your streak. Click her any time, she\'s usually on the left.' : 'Nila is my teammate, but she isn\'t on this page.', [{ label: 'Say hi to Nila', run: function () { closeChat(); if (window.aiwaNila) window.aiwaNila.open(); } }].concat(mainChips().slice(0, 2)));
    }
    if (/^(hi+|hello+|hey+|hai|helo|vanakkam|namaste|namaskaram|yo|hola|good (morning|afternoon|evening|night))\b/.test(t) && words <= 4) {
      var nm = userName();
      return reply(pick(['Hello', 'Hi', 'Hey']) + (nm ? ' ' + nm : '') + '! ' + pick(['What are we learning today?', 'Good to see you. What shall we explore?', 'Ask me anything about AI, or pick one:']), mainChips());
    }
    if (/how (are|r) (you|u)|how's it going|hows it going|what's up|whats up|wassup|how do you do/.test(t)) {
      return reply(pick(['All circuits happy, thanks for asking! How is your learning going?', 'Running at full battery! Are you enjoying the lessons?', 'Feeling sharp. Just finished re-reading all 400+ chapters. What about you?']), [{ label: 'Going well', run: function () { reply('Great! Keep going. Want a quick question to lock it in?', [{ label: 'Quiz me', run: startQuiz }, { label: 'Later', run: backToLearning }]); } }, { label: 'A bit stuck', run: stuck }]);
    }
    if (/\b(bored|boring|tired|sleepy|exhausted)\b/.test(t) && words <= 6) {
      return reply(pick(['Totally fair. Brains need breaks too. Here\'s something light:', 'Let\'s wake up those neurons:']) + '\n\n' + pick(JOKES), [{ label: 'Another joke', run: tellJoke }, { label: 'Fun fact', run: tellFact }, { label: 'Quick quiz', run: startQuiz }]);
    }
    if (/\b(stuck|confus|difficult|hard|don't understand|dont understand|lost|give up|cant understand|can't understand)\b/.test(t) && words <= 6 && !/^(what|how|why|is|are|does|do|which)\b/.test(t)) return stuck();
    if (/\b(joke|funny|laugh|make me smile)\b/.test(t) && words <= 6) return tellJoke();
    if (/\b(fun fact|a fact|trivia|did you know|something interesting)\b/.test(t) && words <= 6) return tellFact();
    if (/\b(quiz me|quiz|test me|question me|ask me a question)\b/.test(t) && words <= 5) return startQuiz();
    if (/who (made|built|created|designed) (you|this)|who is arasu|about (this )?site|about arasu|who runs/.test(t)) {
      return reply(['This site is built by ', { b: 'Arasu' }, ', who is learning AI from scratch and publishing everything he learns here. More on the ', { a: 'About page', href: '/about/' }, '.'], mainChips());
    }
    if (/who are you|what are you|your name|are you (a )?(robot|bot|ai|human|real|chatgpt|gpt|claude)|what can you do|^help$|how do you work/.test(t)) {
      return reply('I\'m ' + NAME + ', ' + ROLE + '. Ask me anything that is covered on this site and I will answer from the lessons, courses, quizzes and glossary, with a link to the exact section. I can follow up ("why?", "give an example", "more"), compare two ideas, quiz you and suggest what to read next. I only answer from what Arasu has written here, so if the site does not cover something I will say so and not guess. Nothing you type leaves your browser.', mainChips());
    }
    if (/^(thanks|thank you|thx|ty|tnx|super|nice|great|awesome|cool|ok|okay|good|wow|perfect|got it)\b/.test(t) && words <= 4) {
      return reply(pick(['Happy to help!', 'Anytime!', 'You\'re welcome!']) + ' ' + pick(['Keep going, you\'re doing great.', 'I\'ll be in the corner if you need me.', 'One step at a time.']), mainChips());
    }
    if (/^(bye|goodbye|see you|see ya|good night|gn|later|tata)\b/.test(t)) {
      reply(pick(['Bye! Come back soon. I\'ll keep your spot warm.', 'See you! Learn something small every day.', 'Good night! Your brain will tidy up today\'s learning while you sleep.']));
      return setTimeout(closeChat, 2200);
    }
    if (/^(more|tell me more|go on|continue|and then|what else|keep going|more please)$/.test(t)) return tellMore();
    if (/\b(what next|whats next|what's next|learn next|next lesson|continue|my progress|where was i|where did i stop)\b/.test(t)) return suggestNext();
    if (/\b(where (do|should|can) i start|beginner|new to ai|from scratch|from zero|how to start|learning path|what should i learn|roadmap)\b/.test(t) && words <= 7) return whereToStart();
    if (/\b(courses|labs|animations?|interactive)\b/.test(t) && words <= 6) return listCourses();
    if (/\b(continue|where was i|last time|resume)\b/.test(t)) return resume();
    answer(text);
  }
  function stuck() {
    var c = currentChapter();
    reply(['That\'s normal. Everyone gets stuck; it means you\'re learning something new. Three things that help:\n1. Read the chapter\'s first paragraph and key takeaways again.\n2. Move the sliders in the animation and watch what changes.\n3. Look the word up in the ', { a: 'glossary', href: '/glossary/' }, ', or type it here.' + (c && c.id !== 'ch00' ? '\n\nWhich part of "' + c.title + '" is confusing? Type a word from it.' : '')],
      [{ label: 'Tell me a joke first', run: tellJoke }, { label: 'Where should I start?', run: whereToStart }]);
  }
  function resume() {
    var last = lastVisit();
    if (last && last.u !== location.pathname + location.hash) reply(['Last time you were on ', { a: last.t, href: last.u }, '.'], mainChips());
    else reply('You\'re right where you left off. Keep going!', mainChips());
  }

  /* ---------- remember the last page (this device only) ---------- */
  function lastVisit() { try { return JSON.parse(store.get('localStorage', 'last') || 'null'); } catch (e) { return null; } }
  var previous = lastVisit();
  function saveVisit() { store.set('localStorage', 'last', JSON.stringify({ t: pageTitle(), u: location.pathname + location.hash, at: now() })); }

  /* ---------- gentle pop-up timing ---------- */
  var pops = parseInt(store.get('sessionStorage', 'pops') || '0', 10) || 0;
  var lastPopAt = parseInt(store.get('sessionStorage', 'popAt') || '0', 10) || 0;
  var lastActive = now();
  function canPop() {
    return !quiet && pops < MAX_POPS && document.visibilityState === 'visible' &&
      !root.classList.contains('is-open') && !bubble.classList.contains('is-on') && now() - lastPopAt >= MIN_GAP_MS;
  }
  function pop(text, options) {
    if (!canPop()) return false;
    pops++; lastPopAt = now();
    store.set('sessionStorage', 'pops', String(pops));
    store.set('sessionStorage', 'popAt', String(lastPopAt));
    comeOut(function () { say(text, options); });
    return true;
  }
  function firstHello() {
    var n = userName(), c = currentChapter();
    if (previous && previous.at && now() - previous.at > 30 * 60000 && previous.u !== location.pathname + location.hash && Math.random() < 0.6) {
      return pop('Welcome back' + (n ? ', ' + n : '') + '! Last time you were reading "' + previous.t + '". Want to pick up there?',
        [{ label: 'Take me there', run: function () { location.href = previous.u; } }, { label: 'Ask a question', run: askPrompt }]);
    }
    if (course && c && c.id !== 'ch00') {
      return pop(pick(['Hi' + (n ? ' ' + n : '') + '! I\'m ' + NAME + ', ' + ROLE + '. How is "' + c.title + '" going so far?', 'Hey, I\'m ' + NAME + ', ' + ROLE + '! Reading "' + c.title + '"? Want a quick question to check it\'s sinking in?']),
        [{ label: 'Quiz me', run: startQuiz }, { label: 'It\'s confusing', run: stuck }, { label: 'Fun fact', run: tellFact }]);
    }
    return pop(pick([
      timeGreeting() + (n ? ', ' + n : '') + '! I\'m ' + NAME + ', ' + ROLE + '. Can I help you find something?',
      'Hi, I\'m ' + NAME + ', ' + ROLE + '! New here? I can show you where to start, or quiz you on what you know.',
      'Hello! I\'m ' + NAME + ', ' + ROLE + '. Fancy a 30-second AI quiz while you browse?',
    ]), [{ label: 'Where should I start?', run: whereToStart }, { label: 'Quiz me', run: startQuiz }, { label: 'Just browsing', run: function () { reply('No problem! I\'ll be in the corner. Click me anytime.', mainChips()); } }]);
  }
  function chapterDone(info) {
    var opts = [{ label: 'Quiz me', run: startQuiz }, { label: 'Fun fact', run: tellFact }];
    if (info.nextHref) opts.unshift({ label: 'Next chapter', run: function () { closeChat(); location.hash = info.nextHref.replace(/^.*#/, '#'); } });
    pop(pick(['You finished "' + info.title + '". Nice work! ', 'That\'s "' + info.title + '" done! ']) +
      pick(['Take a 20-second breather?', 'Want to check it stuck with one quick question?', 'Ready for the next one?']), opts.slice(0, 3));
  }
  function idleHello() {
    pop(pick(['Still with me? A short break helps your brain store what you just read.', 'Taking a pause? Here\'s a quick way to recharge.', 'Hey, no rush. Want something light before you carry on?']),
      [{ label: 'Tell me a joke', run: tellJoke }, { label: 'Fun fact', run: tellFact }, { label: 'Quiz me', run: startQuiz }]);
  }

  // watch for the end of a chapter or lesson
  var endObserver = null, doneFor = {};
  function watchEnd() {
    if (!('IntersectionObserver' in window)) return;
    if (endObserver) endObserver.disconnect();
    var target = null, info = null;
    if (course) {
      var c = currentChapter();
      if (!c || c.id === 'ch00') return;
      target = c.el.querySelector('.pager') || c.el.lastElementChild;
      var next = c.el.querySelector('.pager .next');
      info = { key: c.id, title: c.title, nextHref: next ? next.getAttribute('href') : null };
    } else if (isLesson) {
      target = document.querySelector('.lesson .prose') ;
      target = target && (target.lastElementChild || target);
      info = { key: path, title: pageTitle(), nextHref: null };
    }
    if (!target || doneFor[info.key]) return;
    var shownAt = now();
    endObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        // only count it if the reader spent a little while on the chapter
        if (e.isIntersecting && !doneFor[info.key] && now() - shownAt > (MIN_GAP_MS < 10000 ? 1000 : 40000)) {
          doneFor[info.key] = true;
          endObserver.disconnect();
          setTimeout(function () { chapterDone(info); }, 1200);
        }
      });
    }, { threshold: 0.6 });
    endObserver.observe(target);
  }

  /* ---------- what to read next ---------- */
  function readJSON(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function suggestNext() {
    loadIndex().then(function (ix) {
      var lessons = ix.lessons.map(function (l) { return { t: l.t, u: l.u, n: l.n }; });
      var i = -1;
      lessons.forEach(function (l, k) { if (l.u === path) i = k; });
      var parts = [];
      if (i >= 0 && i < lessons.length - 1) {
        var nx = lessons[i + 1];
        parts.push('The lesson after this one:', { hit: 'Lesson ' + nx.n + ': ' + nx.t, href: nx.u, sub: 'Next lesson' });
      } else {
        parts.push('New to AI? Start at the very beginning:', { hit: 'Lesson ' + lessons[0].n + ': ' + lessons[0].t, href: lessons[0].u, sub: 'Start here' });
      }
      parts.push('\nOr jump straight to any topic: tell me what you want to learn, or browse ', { a: 'all stages', href: '/learn/' }, '.');
      reply(parts, [{ label: 'Quiz me', run: startQuiz }, { label: 'Fun fact', run: tellFact }]);
    }, offline);
  }

  /* ---------- explain a highlighted passage ---------- */
  function explainText(text) {
    addMe('Explain: "' + (text.length > 90 ? text.slice(0, 87) + '…' : text) + '"');
    loadIndex().then(function (ix) {
      prep(ix);
      var nt = ' ' + norm(text) + ' ';
      var found = ix.glossary.filter(function (g) {
        var names = [g._t].concat(g._alias ? [g._alias] : []);
        return names.some(function (n) { return n && n.length > 1 && nt.indexOf(' ' + n + ' ') >= 0; });
      }).sort(function (a, b) { return b._t.length - a._t.length; }).slice(0, 4);
      var r = search(ix, text);
      var parts = [];
      if (found.length) {
        parts.push('Here are the key terms in that passage:');
        found.forEach(function (g) { parts.push('\n\n', { b: g.t }, ': ' + g.m); });
      }
      var hits = r.hits.filter(function (h) { return h.u.split('#')[0] !== path; });
      if (hits.length) {
        parts.push(found.length ? '\n\nTo go deeper:' : 'I can\'t rewrite text like a large AI model, but these pages explain this idea step by step:');
        hits.forEach(function (h) { parts.push({ hit: h.t, href: h.u, sub: h.sub }); });
      }
      if (!parts.length) parts.push('I couldn\'t find a key term from that passage in my notes. Try highlighting a single term, such as "gradient" or "overfitting", or ask me in your own words.');
      reply(parts, [{ label: 'What should I learn next?', run: suggestNext }, { label: 'Quiz me', run: startQuiz }]);
    }, offline);
  }
  var selBtn = el('button', 'av-selbtn', '🤖 Ask Chitti');
  selBtn.type = 'button';
  selBtn.setAttribute('aria-label', 'Ask ' + NAME + ' to explain the highlighted text');
  var selText = '';
  selBtn.addEventListener('mousedown', function (e) { e.preventDefault(); });
  selBtn.addEventListener('click', function () {
    selBtn.classList.remove('is-on');
    var t = selText;
    openChat(function () { explainText(t); });
  });
  function checkSelection() {
    var sel = window.getSelection ? window.getSelection() : null;
    var t = sel && !sel.isCollapsed ? String(sel).replace(/\s+/g, ' ').trim() : '';
    if (!t || t.length < 3 || t.length > 400 || !sel.rangeCount) { selBtn.classList.remove('is-on'); return; }
    var node = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode);
    if (!node || !node.closest || node.closest('.arivu, input, textarea, .quiz, .cm-editor, .py-edit') || !node.closest('main, .prose, article, section, .chapter')) { selBtn.classList.remove('is-on'); return; }
    var rect = sel.getRangeAt(0).getBoundingClientRect();
    if (!rect || (!rect.width && !rect.height)) { selBtn.classList.remove('is-on'); return; }
    selText = t;
    selBtn.style.top = Math.max(8, rect.top + window.scrollY - 44) + 'px';
    selBtn.style.left = Math.min(window.scrollX + document.documentElement.clientWidth - 140, Math.max(8, rect.left + window.scrollX + rect.width / 2 - 60)) + 'px';
    selBtn.classList.add('is-on');
  }
  document.addEventListener('mouseup', function () { setTimeout(checkSelection, 10); });
  document.addEventListener('keyup', function (e) { if (e.shiftKey || e.key === 'Shift') setTimeout(checkSelection, 10); });
  document.addEventListener('selectionchange', function () { if (window.getSelection && window.getSelection().isCollapsed) selBtn.classList.remove('is-on'); else if ('ontouchstart' in window) { clearTimeout(selBtn._t); selBtn._t = setTimeout(checkSelection, 600); } });

  /* ---------- a small API for other parts of the site (quiz hints) ---------- */
  window.aiwaChitti = {
    say: function (text) { openChat(function () { reply(text, [{ label: 'Thanks!', run: function () { reply(pick(['Good luck!', 'You\'ve got this.', 'Go for it!'])); } }]); }); },
    next: function () { openChat(suggestNext); },
    ask: function (q) { openChat(function () { addMe(q); handle(q); }); },
    quip: function (text, ms, side) { if (!root.classList.contains('is-open') && !bubble.classList.contains('is-on')) showQuip(text, ms, side); },
    pos: function () { var r = bot.getBoundingClientRect(); return { x: r.left + r.width / 2, w: r.width, open: root.classList.contains('is-open') || bubble.classList.contains('is-on') || root.classList.contains('is-quiet') }; },
    close: function () { if (root.classList.contains('is-open')) closeChat(); },
    pause: function (ms) { clearTimeout(walkTimer); walkTimer = setTimeout(stroll, ms || 6000); },
    setMode: function (m) { setMode(m, m === 'stay' ? walkX : 0); },
  };

  /* ---------- events ---------- */
  bot.addEventListener('click', function () { if (justDragged) return; if (root.classList.contains('is-open')) closeChat(); else openChat(); });
  modeBtn.addEventListener('click', function () {
    if (mode === 'walk') { setMode('stay', 0); reply('Okay, I\'ll stay in this corner. Drag me left or right to park me somewhere else.'); }
    else { setMode('walk'); reply('Walking again! I\'ll stroll along the bottom now and then.'); }
  });
  window.addEventListener('resize', function () { if (walkX < -maxLeft()) moveTo(-maxLeft(), 2000); });
  closeBtn.addEventListener('click', closeChat);
  bubbleX.addEventListener('click', function () { hideBubble(); });
  quietBtn.addEventListener('click', function () {
    quiet = !quiet;
    store.set('localStorage', 'quiet', quiet ? '1' : '0');
    setQuietLabel();
    reply(quiet ? 'Got it, I won\'t pop up any more. I\'ll stay small in the corner; click me whenever you need me.' : 'Yay! I\'ll say hello now and then, gently.');
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim();
    if (!v) return;
    input.value = '';
    addMe(v);
    handle(v);
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (root.classList.contains('is-open')) closeChat(); else hideBubble(); }
  });
  ['scroll', 'mousemove', 'keydown', 'touchstart', 'click'].forEach(function (ev) {
    window.addEventListener(ev, function () { lastActive = now(); }, { passive: true });
  });
  window.addEventListener('hashchange', function () { setTimeout(function () { watchEnd(); saveVisit(); }, 400); });
  window.addEventListener('pagehide', saveVisit);

  function start() {
    document.body.appendChild(root);
    document.body.appendChild(selBtn);
    setQuietLabel();
    setModeLabel();
    bot.setAttribute('aria-expanded', 'false');
    if (mode === 'stay' && homeX < 0) { walker.style.transitionDuration = '0ms'; root.classList.add('is-out'); walkX = clampX(homeX); walker.style.transform = 'translateX(' + walkX + 'px)'; }
    else walkTimer = setTimeout(stroll, 5000 + Math.random() * 4000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && mode === 'walk') { clearTimeout(walkTimer); walkTimer = setTimeout(stroll, 4000); } });
    // a friendly wave on arrival, without opening anything
    if (!quiet) setTimeout(function () { flash('is-waving', 2000); }, 1500);
    // courses switch to the linked chapter during their own start-up, so arm the watcher a moment later
    setTimeout(watchEnd, 1200);
    setTimeout(saveVisit, 1200);
    // first hello after 45 seconds of the page being visible
    var visibleFor = 0, tick = FIRST_HELLO_MS < 10000 ? 1000 : 5000;
    var helloTimer = setInterval(function () {
      if (document.visibilityState === 'visible') visibleFor += tick;
      if (visibleFor >= FIRST_HELLO_MS) { clearInterval(helloTimer); if (pops === 0 || now() - lastPopAt > 10 * 60000) firstHello(); }
    }, tick);
    // idle check
    setInterval(function () {
      if (now() - lastActive >= IDLE_MS && document.visibilityState === 'visible') { lastActive = now(); idleHello(); }
    }, IDLE_MS < 20000 ? 1000 : 15000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
