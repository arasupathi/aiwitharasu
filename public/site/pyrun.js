/* Run Python in the browser on lesson pages, using Pyodide (Python compiled to WebAssembly).
   Nothing is installed and nothing is sent to a server: the code runs on the reader's device.
   Python loads only when someone first presses Run (about 10 MB, then cached by the browser).
   All examples on one page share one namespace, like a notebook, so later examples can use
   variables defined in earlier ones. "Reset Python" starts a fresh namespace. */
(function () {
  'use strict';
  var PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/';
  var blocks = document.querySelectorAll('.prose pre[data-language="python"]');
  var pyPromise = null, ns = null, busy = false;
  function loadScript(src) {
    return new Promise(function (ok, fail) {
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = function () { fail(new Error('Could not download Python. Check your internet connection.')); };
      document.head.appendChild(s);
    });
  }
  function getPython(status) {
    if (!pyPromise) {
      status('Loading Python… the first time takes a few seconds (about 10 MB, then it is cached).');
      pyPromise = loadScript(PYODIDE + 'pyodide.js')
        .then(function () { return window.loadPyodide({ indexURL: PYODIDE }); })
        .then(function (py) {
          // hide two warnings that only confuse a learner: one comes from Pyodide itself, one from scikit-learn's small demo networks
          py.runPython('import warnings\nwarnings.filterwarnings("ignore", message=".*as_object_map.*")\nwarnings.filterwarnings("ignore", message=".*Maximum iterations.*")');
          ns = py.runPython('{"__name__": "__main__"}'); return py;
        });
      pyPromise.catch(function () { pyPromise = null; });
    }
    return pyPromise;
  }

  // other pages (the weekly challenge) can borrow the same Python: window.aiwaPython(statusFn) -> Promise<pyodide>
  window.aiwaPython = getPython;
  if (!blocks.length) return;

  function clean(code) {
    // a few lesson examples show interactive-prompt style ">>> x"; strip the prompts
    if (/^>>> /m.test(code)) {
      code = code.split('\n').filter(function (l) { return /^(>>> |\.\.\. ?)/.test(l); })
        .map(function (l) { return l.replace(/^(>>> |\.\.\. ?)/, ''); }).join('\n');
    }
    return code.replace(/\n+$/, '');
  }

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  blocks.forEach(function (pre) {
    var wrap = pre.closest('.code-wrap') || pre.parentNode;
    var codeEl = pre.querySelector('code') || pre;
    var original = codeEl.innerText.replace(/\n$/, '');
    if (!original.trim()) return;

    var bar = el('div', 'py-bar');
    var run = el('button', 'py-btn py-run', '▶ Run'); run.type = 'button';
    var edit = el('button', 'py-btn', 'Edit'); edit.type = 'button';
    var reset = el('button', 'py-btn', 'Undo edits'); reset.type = 'button'; reset.hidden = true;
    bar.appendChild(run); bar.appendChild(edit); bar.appendChild(reset);
    var out = el('div', 'py-out'); out.hidden = true;
    out.setAttribute('aria-live', 'polite');
    var area = null;
    wrap.insertAdjacentElement('afterend', bar);
    bar.insertAdjacentElement('afterend', out);

    function currentCode() { return area ? area.value : original; }
    function show(text, kind) {
      out.hidden = false;
      out.className = 'py-out' + (kind ? ' is-' + kind : '');
      out.textContent = '';
      var head = el('span', 'py-out-label', kind === 'error' ? 'Error' : kind === 'info' ? 'Python' : 'Output');
      out.appendChild(head);
      out.appendChild(el('pre', null, text));
    }

    edit.addEventListener('click', function () {
      if (area) { area.focus(); return; }
      area = el('textarea', 'py-edit');
      area.value = original;
      area.spellcheck = false;
      area.setAttribute('aria-label', 'Edit the Python code, then press Run');
      area.rows = Math.min(30, original.split('\n').length + 1);
      area.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run.click(); }
        if (e.key === 'Tab') { e.preventDefault(); var s = area.selectionStart; area.setRangeText('    ', s, area.selectionEnd, 'end'); }
      });
      wrap.style.display = 'none';
      wrap.insertAdjacentElement('afterend', area);
      edit.hidden = true; reset.hidden = false;
      area.focus();
    });
    reset.addEventListener('click', function () {
      if (!area) return;
      area.remove(); area = null; wrap.style.display = '';
      edit.hidden = false; reset.hidden = true;
    });

    run.addEventListener('click', function () {
      if (busy) { show('Another example is still running. Wait a moment.', 'info'); return; }
      busy = true; run.disabled = true; run.textContent = '… Running';
      var code = clean(currentCode());
      getPython(function (m) { show(m, 'info'); }).then(function (py) {
        var buf = [];
        py.setStdout({ batched: function (s) { buf.push(s); } });
        py.setStderr({ batched: function (s) { buf.push(s); } });
        py.setStdin({ stdin: function () { var v = window.prompt('Your program is asking for input:'); return v == null ? '' : v; } });
        return py.loadPackagesFromImports(code, { messageCallback: function () {}, errorCallback: function () {} }).catch(function () {}).then(function () {
          return py.runPythonAsync(code, { globals: ns }).catch(function (err) {
            // a library can need a second package that the import scan cannot see (pandas needs scipy for some methods): load it and try once more
            var m = /loadPackage\("([\w.-]+)"\)/.exec(String(err && err.message || err));
            if (!m) throw err;
            buf.length = 0;
            return py.loadPackage(m[1], { messageCallback: function () {}, errorCallback: function () {} }).then(function () { return py.runPythonAsync(code, { globals: ns }); });
          });
        }).then(function (result) {
          var text = buf.join('\n');
          if (result !== undefined && result !== null && !/print\s*\(/.test(code.split('\n').pop())) {
            try { var r = String(result); if (r && r !== 'None') text += (text ? '\n' : '') + r; } catch (e) { /* ignore */ }
          }
          if (result && result.destroy) result.destroy();
          show(text || '(the program ran and printed nothing)');
        }, function (err) {
          var msg = String(err && err.message || err);
          // keep only the useful end of a Python traceback
          var lines = msg.replace(/^PythonError:\s*/, '').split('\n');
          var first = -1;
          for (var i = 0; i < lines.length; i++) { if (/File "<exec>"/.test(lines[i])) { first = i; break; } }
          if (first >= 0) lines = ['Traceback (most recent call last):'].concat(lines.slice(first));
          else lines = lines.filter(function (l) { return !/File "\/lib\/python|_pyodide|pyodide\/_base|CodeRunner|run_async|^\s*\.\.\.<\d+ lines>|coroutine = eval/.test(l); });
          var t = lines.join('\n').replace(/File "<exec>"/g, 'File "your code"').trim();
          if (/ModuleNotFoundError/.test(t)) t += '\n\nThis module is not available in the browser. Run this example on your own computer (Lesson 2.2 shows how).';
          if (/FileNotFoundError/.test(t)) t += '\n\nThe browser has no files from your computer. This example needs a real file, so run it on your own computer.';
          show((buf.join('\n') ? buf.join('\n') + '\n' : '') + t, 'error');
        });
      }).catch(function (e) {
        show(String(e && e.message || e), 'error');
      }).then(function () { busy = false; run.disabled = false; run.textContent = '▶ Run'; });
    });
  });

  // one "Reset Python" link at the top of the page
  var prose = document.querySelector('.prose');
  if (prose) {
    var note = el('p', 'py-note');
    note.appendChild(document.createTextNode('Every Python example on this page has a ▶ Run button. The code runs in your browser, so nothing to install. Examples share their variables, like a notebook. '));
    var r = el('button', 'py-link', 'Reset Python'); r.type = 'button';
    r.addEventListener('click', function () {
      if (!pyPromise) { r.textContent = 'Nothing to reset yet'; return; }
      pyPromise.then(function (py) { if (ns && ns.destroy) ns.destroy(); ns = py.runPython('{"__name__": "__main__"}'); r.textContent = 'Python was reset ✓'; setTimeout(function () { r.textContent = 'Reset Python'; }, 1800); });
    });
    note.appendChild(r);
    prose.insertBefore(note, prose.firstChild);
  }
})();
