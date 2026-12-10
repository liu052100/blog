'use strict';
// {% radar %}：把 source/_data/radar.yml 渲染成 /radar/ 页面的项目卡片
const LEVELS = { 推荐装: 'green', 可以试试: 'blue', 先观望: 'orange', 已换掉: 'secondtext' };
const BASIS = ['在用', '实测过', '看过资料'];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const STYLE = `<style>
.radar-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:16px;margin:12px 0 32px}
.radar-card{display:flex;flex-direction:column;gap:8px;padding:18px 20px;border:1px solid var(--anzhiyu-card-border);border-top:4px solid var(--radar-c);border-radius:12px;background:var(--anzhiyu-card-bg)}
.radar-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
.radar-card .radar-name{margin:0;padding:0;font-size:1.15rem;line-height:1.4;overflow-wrap:anywhere}
.radar-basis{flex:none;font-size:.8rem;color:var(--anzhiyu-secondtext);border:1px solid var(--anzhiyu-card-border);border-radius:6px;padding:0 8px;line-height:1.7}
#article-container .radar-card p{margin:0;font-size:.95rem;line-height:1.65}
.radar-card .radar-sub{color:var(--anzhiyu-secondtext)}
.radar-card .radar-links{margin-top:auto!important;padding-top:6px;display:flex;gap:16px}
</style>`;

hexo.extend.tag.register('radar', () => {
  const items = hexo.locals.get('data').radar;
  items.forEach(p => {
    if (!LEVELS[p.level] || !BASIS.includes(p.basis) || !p.what || !p.who || !p.note || !p.post) {
      throw new Error(`radar.yml 里「${p.name}」没填全，或 level / basis 写错了`);
    }
  });
  const card = p => `<div class="radar-card" style="--radar-c:var(--anzhiyu-${LEVELS[p.level]})">`
    + `<div class="radar-head"><h3 class="radar-name">${esc(p.name)}</h3><span class="radar-basis">${p.basis}</span></div>`
    + `<p>${esc(p.what)}</p><p class="radar-sub"><b>适合：</b>${esc(p.who)}</p><p class="radar-sub"><b>注意：</b>${esc(p.note)}</p>`
    + `<p class="radar-links"><a href="${esc(p.post)}">看全文</a>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">项目地址</a>` : ''}</p></div>`;
  return STYLE + Object.keys(LEVELS).map(level => {
    const list = items.filter(p => p.level === level);
    return list.length ? `<h2 id="${level}">${level}</h2><div class="radar-grid">${list.map(card).join('')}</div>` : '';
  }).join('');
});
