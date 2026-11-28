/* Code blocks: mark program output, and add a Copy button to the rest. */
(function () {
      // Code blocks: mark program output, and add a Copy button to the rest.
      document.querySelectorAll('.prose pre').forEach((pre) => {
        const code = pre.querySelector('code') || pre;
        const first = (code.textContent || '').split('\n')[0].trim();
        const wrap = document.createElement('div');
        wrap.className = 'code-wrap';
        pre.parentNode.insertBefore(wrap, pre);
        wrap.appendChild(pre);
        if (/^#\s*Output\b/i.test(first)) {
          wrap.classList.add('is-output');
          const label = first.replace(/^#\s*/, '').replace(/:$/, '');
          const firstLine = code.querySelector('.line');
          if (firstLine) { const nl = firstLine.nextSibling; firstLine.remove(); if (nl && nl.nodeType === 3) nl.remove(); } else code.textContent = code.textContent.replace(/^[^\n]*\n/, '');
          const tag = document.createElement('span');
          tag.className = 'code-tag';
          tag.textContent = label;
          wrap.prepend(tag);
          return;
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'code-copy';
        btn.textContent = 'Copy';
        btn.addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(code.innerText.replace(/\n$/, '')); btn.textContent = 'Copied'; }
          catch (e) { btn.textContent = 'Select and copy'; }
          setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
        });
        wrap.appendChild(btn);
      });
    
})();
