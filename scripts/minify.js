'use strict';
// 生成后压缩主题自带的 css/js（主题发布的是未压缩版本，index.css 有 680KB）。
// 只处理 css/ 和 js/ 下的文件，pluginsSrc/ 里的第三方文件本来就是压缩版。
const CleanCSS = require('clean-css');
const { minify } = require('terser');

function readStream(stream) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on('data', c => chunks.push(Buffer.from(c)));
    stream.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    stream.on('error', reject);
  });
}

hexo.extend.filter.register('after_generate', async function () {
  const routes = hexo.route.list().filter(p => /^(css|js)\/.+\.(css|js)$/.test(p) && !/\.min\./.test(p));
  for (const route of routes) {
    const src = await readStream(hexo.route.get(route));
    let out = src;
    if (route.endsWith('.css')) {
      const res = new CleanCSS({ level: 1 }).minify(src);
      if (!res.errors.length) out = res.styles;
    } else {
      const res = await minify(src);
      if (res.code) out = res.code;
    }
    if (out.length < src.length) hexo.route.set(route, out);
  }
});
