'use strict';
// 生成 sitemap.xml（给搜索引擎）、search.json（给站内搜索）和 posts.json（给 push/server.js 判断有没有新文章）
const { stripHTML, unescapeHTML } = require('hexo-util');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// 去掉样式、代码行号和标签，只留正文文字
const plain = html => unescapeHTML(stripHTML(html.replace(/<style[\s\S]*?<\/style>|<td class="gutter">[\s\S]*?<\/td>/g, '').replace(/<\/?(p|br|li|td|th|h\d|div|tr)\b[^>]*>/g, ' '))).replace(/\s+/g, ' ').trim();

hexo.extend.generator.register('seo', function (locals) {
  const posts = locals.posts.sort('-date').toArray();
  const pages = locals.pages.toArray().filter(p => p.path.endsWith('.html'));
  const urls = [
    { loc: hexo.config.url + '/' },
    ...[...posts, ...pages].map(p => ({ loc: p.permalink.replace(/index\.html$/, ''), mod: p.updated.format('YYYY-MM-DD') })),
  ];
  return [
    {
      path: 'sitemap.xml',
      data: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + urls.map(u => `<url><loc>${esc(u.loc)}</loc>${u.mod ? `<lastmod>${u.mod}</lastmod>` : ''}</url>`).join('\n')
        + '\n</urlset>\n',
    },
    {
      path: 'search.json',
      data: JSON.stringify([...posts, ...pages.filter(p => !p.type)].map(p => ({
        title: p.title,
        url: p.permalink.replace(/index\.html$/, '').replace(hexo.config.url, ''),
        tags: p.tags ? p.tags.map(t => t.name) : [],
        content: plain(p.content),
      }))),
    },
    { path: 'posts.json', data: JSON.stringify(posts.map(p => ({ title: p.title, url: p.permalink }))) },
  ];
});
