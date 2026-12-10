'use strict';
// 生成 sitemap.xml（给搜索引擎）和 posts.json（给 push/server.js 判断有没有新文章）
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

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
    { path: 'posts.json', data: JSON.stringify(posts.map(p => ({ title: p.title, url: p.permalink }))) },
  ];
});
