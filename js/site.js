(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const menu = $('#menu');
  const nav = $('#nav');
  const theme = $('#theme');
  const dialog = $('#search-dialog');
  const input = dialog.querySelector('input');
  const matches = $('#matches');
  const terms = window.GUBEN_INDEX || [];
  const base = document.body.dataset.base;
  const inMenu = () => menu.getAttribute('aria-expanded') === 'true';
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '收起导航' : '打开导航');
  }
  menu.addEventListener('click', () => {
    setMenu(!inMenu());
    if (inMenu()) nav.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (inMenu() && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (inMenu() && !nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
  matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));
  function themeLabel() {
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-label', dark ? '切换浅色模式' : '切换深色模式');
    $('meta[name="theme-color"]').content = dark ? '#131e2b' : '#faf9f5';
  }
  themeLabel();
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('guben-theme', root.dataset.theme); } catch {}
    themeLabel();
  });
  function results() {
    const q = input.value.trim().toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//, '');
    const score = ([title,,desc,body]) => title.toLowerCase().includes(q) ? 3 :
      desc.toLowerCase().includes(q) ? 2 : body.toLowerCase().includes(q) ? 1 : 0;
    const rows = q ? terms.filter(score).sort((a,b) => score(b) - score(a)
      || Number(b[1].includes('#pmid-')) - Number(a[1].includes('#pmid-'))) :
      terms.filter(item => ['研究论文','个人简历','关于我','更新日志'].includes(item[0]));
    matches.replaceChildren();
    for (const [title,url,desc] of rows) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      const small = document.createElement('small');
      a.href = base + url;
      a.textContent = title;
      small.textContent = desc;
      a.append(small);
      a.addEventListener('click', () => dialog.close());
      li.append(a);
      matches.append(li);
    }
    $('#search-state').textContent = !q ? '常用入口' : rows.length ? '找到 ' + rows.length + ' 条结果' : '没有匹配的内容，请试试其他关键词。';
    matches.scrollTop = 0;
  }
  function openSearch() {
    setMenu(false);
    input.value = '';
    results();
    dialog.showModal();
    input.focus();
  }
  $('#search').addEventListener('click', openSearch);
  $('#close-search').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  input.addEventListener('input', results);
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Enter') matches.querySelector('a')?.click();
    if (event.key === 'ArrowDown') { event.preventDefault(); matches.querySelector('a')?.focus(); }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && inMenu()) { setMenu(false); menu.focus(); }
    if (event.key === '/' && !dialog.open && !event.altKey && !event.metaKey && !event.ctrlKey
      && !event.target.matches('input, textarea, [contenteditable]')) { event.preventDefault(); openSearch(); }
  });
  document.querySelectorAll('button[data-ref]').forEach(button => {
    const label = button.querySelector('span');
    let reset;
    button.addEventListener('click', async () => {
      const ref = button.dataset.ref;
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(ref);
        label.textContent = '已复制';
        reset = setTimeout(() => { label.textContent = '复制引用'; }, 2200);
      } catch {
        // The browser may deny clipboard access on an offline page.
        let field = button.parentElement.querySelector('textarea');
        if (!field) {
          field = document.createElement('textarea');
          field.readOnly = true;
          field.setAttribute('aria-label', '论文引用文本');
          field.rows = 5;
          field.value = ref;
          button.parentElement.append(field);
        }
        label.textContent = '选择引用文本';
        field.focus();
        field.select();
      }
    });
  });
  $('#print')?.addEventListener('click', () => window.print());
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    document.querySelectorAll('[data-section]').forEach(row => {
      row.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== row.dataset.section;
    });
  }));
})();
