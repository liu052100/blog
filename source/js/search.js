// 站内搜索：用主题的弹窗样式，数据来自 /search.json（scripts/seo.js 生成），第一次打开时才下载。
// 没用主题自带的脚本：它搜 c++ 这类带符号的词会报错，标签链接也会 404。
(() => {
  const $ = s => document.querySelector(s);
  let data;
  let opened = false;
  let lastFocus;

  const load = () => {
    data = data || fetch('/search.json').then(r => {
      if (!r.ok) throw new Error('search.json ' + r.status);
      return r.json();
    });
    return data;
  };

  const highlight = (el, text, words) => {
    const re = new RegExp('(' + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    text.split(re).forEach((part, i) => {
      if (i % 2) {
        const m = document.createElement('mark');
        m.textContent = part;
        el.append(m);
      } else el.append(part);
    });
    return el;
  };

  const render = posts => {
    const box = $('#local-search-results');
    const query = $('#local-search input').value.trim();
    box.textContent = '';
    if (!query) return;
    const words = query.toLowerCase().split(/\s+/);
    const hits = posts
      .filter(p => words.every(w => p.all.includes(w)))
      .sort((a, b) => words.every(w => b.title.toLowerCase().includes(w)) - words.every(w => a.title.toLowerCase().includes(w)));
    if (!hits.length) {
      box.textContent = `没有找到“${query}”，换个词试试`;
      return;
    }
    hits.forEach(p => {
      const a = document.createElement('a');
      a.className = 'search-hit';
      a.href = p.url;
      a.append(highlight(document.createElement('b'), p.title, words));
      const at = p.content.toLowerCase().indexOf(words[0]);
      const start = Math.max(0, at - 30);
      const snippet = (start ? '…' : '') + p.content.slice(start, start + 110) + '…';
      a.append(highlight(document.createElement('p'), snippet, words));
      box.append(a);
    });
    window.pjax && window.pjax.refresh(box);
  };

  const update = () => load().then(posts => {
    posts.forEach(p => { p.all = p.all || (p.title + ' ' + p.tags.join(' ') + ' ' + p.content).toLowerCase(); });
    const loading = $('#loading-database');
    if (loading) {
      loading.nextElementSibling.style.display = 'block';
      loading.remove();
    }
    render(posts);
  }).catch(e => {
    console.error(e);
    data = null;
    const loading = $('#loading-database');
    if (loading) loading.textContent = '搜索数据加载失败，请关掉重试';
  });

  const close = () => {
    if (!opened) return;
    opened = false;
    document.body.style.overflow = '';
    // 不用主题的 animateOut：它等动画结束事件才隐藏，事件没来弹窗就关不掉
    [$('#local-search .search-dialog'), $('#search-mask')].forEach(el => {
      el.style.animation = '';
      el.style.display = '';
    });
    lastFocus && lastFocus.focus();
  };

  const open = async () => {
    if (opened) return;
    opened = true;
    lastFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    anzhiyu.animateIn($('#search-mask'), 'to_show .5s');
    anzhiyu.animateIn($('#local-search .search-dialog'), 'titleScale .5s');
    await update();
    opened && $('#local-search input').focus();
  };

  const dialog = $('#local-search .search-dialog');
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', '站内搜索');
  $('#local-search input').setAttribute('aria-label', '搜索关键词');
  $('#local-search .search-close-button').setAttribute('aria-label', '关闭搜索');
  $('#local-search input').addEventListener('input', update);
  $('#local-search .search-close-button').addEventListener('click', close);
  $('#search-mask').addEventListener('click', close);
  document.addEventListener('click', e => { if (e.target.closest('#search-button, #menu-search')) open(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('pjax:complete', close); // 点了搜索结果，跳转后收起弹窗
})();
