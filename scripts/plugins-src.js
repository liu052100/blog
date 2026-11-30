'use strict';
// 把主题需要的第三方脚本（pjax、懒加载、图片放大等）从 node_modules 原样发布到 /pluginsSrc/，
// 配合 _config.anzhiyu.yml 里 CDN.third_party_provider: local，页面就不再依赖外部 CDN。
// 只发布已经 npm install 的包；没装的包不会出现，也就不会多发文件。
const fs = require('fs');
const path = require('path');

// 只发布实际用到的包（pjax 无刷新跳转、懒加载、悬停预取、点击放大图片、提示条）
const USED = new Set(['pjax', 'vanilla-lazyload', 'instant.page', 'medium-zoom', 'node-snackbar']);

// 主题的图标字体（导航、社交、标题锚点等图标都靠它）和瀑布流脚本，来自 anzhiyu-theme-static 包，只取这几个文件。
// 字体只发 woff2/woff（现代浏览器够用），不发 eot/ttf/svg 旧格式。
const EXTRA = [
  ['anzhiyu-theme-static', 'icon/ali_iconfont_css.css'],
  ['anzhiyu-theme-static', 'waterfall/waterfall.js'],
  ['anzhiyu-theme-static', 'icon/font_2508400_fpn9ui60u6q.woff2'],
  ['anzhiyu-theme-static', 'icon/font_2508400_fpn9ui60u6q.woff'],
];

hexo.extend.generator.register('plugins_src', function () {
  const plugins = hexo.render.renderSync({ path: path.join(hexo.theme_dir, 'plugins.yml'), engine: 'yaml' });
  const seen = new Set();
  const routes = [];
  Object.keys(plugins).forEach(key => {
    const { name, file } = plugins[key] || {};
    if (!name || !file || !USED.has(name)) return;
    const abs = path.join(hexo.base_dir, 'node_modules', name, file);
    const route = `pluginsSrc/${name}/${file}`;
    if (seen.has(route) || !fs.existsSync(abs)) return;
    seen.add(route);
    routes.push({ path: route, data: () => fs.createReadStream(abs) });
  });
  EXTRA.forEach(([name, file]) => {
    const abs = path.join(hexo.base_dir, 'node_modules', name, file);
    const route = `pluginsSrc/${name}/${file}`;
    if (!seen.has(route) && fs.existsSync(abs)) {
      seen.add(route);
      routes.push({ path: route, data: () => fs.createReadStream(abs) });
    }
  });
  return routes;
});

// 清理主题模板里写死的、本站用不上的外部引用。放在「生成完成后」统一处理所有页面，
// 因为部分引用是模板片段拼进去的，在渲染阶段的过滤器里碰不到。
function cleanHtml(html) {
  return html
    // 音乐播放器、相册等脚本被写死引用到作者的几个包，
    // 这些页面和功能本站都没有，引用只会多发一次必然失败的请求，整条去掉
    .replace(/<(?:script|link)[^>]*(?:src|href)="[^"]*\/pluginsSrc\/(?:anzhiyu-blog-static|hexo-anzhiyu-music|flickr-justified-gallery)\/[^"]*"[^>]*>(?:<\/script>)?/g, '')
    // 文章二维码脚本（来自第三方 CDN）：分享二维码已关闭（ptool.enable: false），页面里没有二维码容器
    .replace(/<script src="https:\/\/cdn\.cbd\.int\/qrcodejs@[^"]+"><\/script>/g, '')
    // 控制台面板里写死的「赞赏二维码」是主题作者的示例图，整块去掉
    .replace(/<div class="console-card-group-reward">[\s\S]*?<\/ul><\/div>/g, '');
}

hexo.extend.filter.register('after_generate', async function () {
  for (const route of hexo.route.list().filter(p => p.endsWith('.html'))) {
    const chunks = [];
    for await (const c of hexo.route.get(route)) chunks.push(Buffer.from(c));
    const src = Buffer.concat(chunks).toString('utf8');
    const out = cleanHtml(src);
    if (out !== src) hexo.route.set(route, out);
  }
});
