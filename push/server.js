'use strict';
// 博客的浏览器推送服务（systemd: blog-push，只听本机，Caddy 把 https://1e9.uno/push/* 转过来）。
// 盯着 hexo 生成的 public/posts.json：出现新文章就推送给订阅者，并用 IndexNow 通知 Bing 等搜索引擎、用推送接口通知百度。
// 订阅者和推送密钥只存在 STATE_DIRECTORY（/var/lib/blog-push），不进仓库。
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

// 新版 Node 连一个地址默认只等 250 毫秒，到境外推送服务器常常不够，会误报连不上
require('net').setDefaultAutoSelectFamilyAttemptTimeout(5000);

const SITE = 'https://1e9.uno';
// IndexNow 的 key 按规定就是公开的（网站根目录有同名 txt），不是密钥
const INDEXNOW_KEY = '6b292edd23fad16661c6bcc298da47d4';
const MAX_SUBS = 5000; // shortcut: 每人一个文件、顺序发送，超过几千人再换数据库
const PUSH_HOSTS = /(^fcm\.googleapis\.com|^jmt17\.google\.com|\.notify\.windows\.com|\.push\.services\.mozilla\.com|\.push\.apple\.com)$/;

// 只允许各浏览器官方的推送地址，防止有人拿本服务去请求任意网址
function validSub(s) {
  try {
    const u = new URL(s.endpoint);
    return u.protocol === 'https:' && !u.port && !u.username && s.endpoint.length < 1024 && PUSH_HOSTS.test(u.hostname)
      && typeof s.keys.p256dh === 'string' && typeof s.keys.auth === 'string';
  } catch { return false; }
}

const freshPosts = (known, posts) => posts.filter(p => !known.includes(p.url));

function main() {
  const webpush = require('web-push');
  const DIR = process.env.STATE_DIRECTORY;
  const SUBS = path.join(DIR, 'subs');
  const STATE = path.join(DIR, 'known.json');
  const BAIDU_DONE = path.join(DIR, 'baidu-done.json');
  const POSTS = process.env.POSTS_FILE;
  fs.mkdirSync(SUBS, { recursive: true });

  const readJson = f => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
  const writeJson = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v)); fs.renameSync(f + '.tmp', f); };

  // 推送密钥首次启动生成，换掉它所有订阅都会失效
  const VAPID = path.join(DIR, 'vapid.json');
  if (!fs.existsSync(VAPID)) writeJson(VAPID, webpush.generateVAPIDKeys());
  const vapid = readJson(VAPID);
  webpush.setVapidDetails(SITE, vapid.publicKey, vapid.privateKey);

  const subFile = endpoint => path.join(SUBS, crypto.createHash('sha256').update(endpoint).digest('hex') + '.json');
  const subFiles = () => fs.readdirSync(SUBS).filter(f => f.endsWith('.json')).map(f => path.join(SUBS, f));

  const send = (sub, msg) => webpush.sendNotification(sub, JSON.stringify(msg), {
    TTL: 3 * 86400,
    timeout: 10000,
    // Google 的推送服务器国内直连不通，只有它走代理
    proxy: /\.google(apis)?\.com$/.test(new URL(sub.endpoint).hostname) ? process.env.FCM_PROXY : undefined,
  });

  async function broadcast(msg) {
    let ok = 0, failed = 0;
    const files = subFiles();
    for (let i = 0; i < files.length; i += 20) {
      await Promise.all(files.slice(i, i + 20).map(async f => {
        try {
          await send(readJson(f), msg);
          ok++;
        } catch (e) {
          failed++;
          if (e.statusCode === 404 || e.statusCode === 410) fs.rmSync(f, { force: true }); // 对方已取消
          else console.error('推送失败', e.statusCode || e.message);
        }
      }));
    }
    console.log(`推送「${msg.title}」：成功 ${ok}，失败 ${failed}`);
  }

  async function indexNow(urls) {
    try {
      const res = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'content-type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host: new URL(SITE).host, key: INDEXNOW_KEY, urlList: urls }),
        signal: AbortSignal.timeout(20000),
      });
      console.log(`IndexNow 提交 ${urls.length} 个网址：${res.status}`);
    } catch (e) { console.error('IndexNow 失败', e.message); }
  }

  // 百度给新站的每日额度很小，超额整批拒收，所以一条一条交，交不动就停，下次接着交
  async function submitBaidu() {
    try {
      const tokenFile = path.join(process.env.CREDENTIALS_DIRECTORY || '', 'baidu-token');
      const posts = readJson(POSTS);
      if (!process.env.CREDENTIALS_DIRECTORY || !fs.existsSync(tokenFile) || !posts) return;
      // 百度这个接口只有 http
      const api = `http://data.zz.baidu.com/urls?site=${SITE}&token=${fs.readFileSync(tokenFile, 'utf8').trim()}`;
      const done = readJson(BAIDU_DONE) || [];
      for (const url of [...posts.map(p => p.url), SITE + '/'].filter(u => !done.includes(u))) {
        const res = await fetch(api, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: url, signal: AbortSignal.timeout(20000) });
        const out = await res.json();
        if (out.success !== 1) return console.log(`百度未收 ${url}：${JSON.stringify(out)}`);
        done.push(url);
        writeJson(BAIDU_DONE, done);
        console.log(`百度已收 ${url}，今日剩余 ${out.remain}`);
      }
    } catch (e) { console.error('百度提交失败', e.message); }
  }

  async function tick() {
    await checkPosts();
    await submitBaidu();
  }

  async function checkPosts() {
    try {
      const posts = readJson(POSTS);
      if (!posts || !posts.length) return;
      const known = readJson(STATE);
      const fresh = freshPosts(known || [], posts);
      if (!fresh.length) return;
      writeJson(STATE, [...(known || []), ...fresh.map(p => p.url)]); // 先记下再发，宁可漏发也不重复打扰
      await indexNow(fresh.map(p => p.url));
      if (!known) return; // 首次启动，旧文章不推送
      if (fresh.length > 3) return console.error(`一次冒出 ${fresh.length} 篇新网址，多半是改了链接，不推送`);
      for (const p of fresh) await broadcast({ title: p.title, body: '1e9 的博客有新文章', url: p.url });
    } catch (e) { console.error('检查新文章失败', e.message); }
  }

  let timer;
  // 文件变了再等 1 分钟，确保整站页面都已生成完
  fs.watchFile(POSTS, { interval: 30000 }, () => { clearTimeout(timer); timer = setTimeout(tick, 60000); });
  setInterval(tick, 6 * 3600 * 1000);
  tick();

  async function handle(req) {
    if (req.method === 'GET' && req.url === '/push/key') return [200, { key: vapid.publicKey }];
    if (req.method !== 'POST' || !['/push/subscribe', '/push/unsubscribe'].includes(req.url)) return [404, {}];
    if (req.headers.origin !== (process.env.ORIGIN || SITE)) return [403, {}];
    let body = '';
    for await (const c of req) if ((body += c).length > 4096) return [413, {}];
    let sub;
    try { sub = JSON.parse(body); } catch { return [400, {}]; }
    if (req.url === '/push/unsubscribe') {
      if (typeof sub?.endpoint === 'string') fs.rmSync(subFile(sub.endpoint), { force: true });
      return [200, {}];
    }
    if (!validSub(sub)) return [400, {}];
    if (subFiles().length >= MAX_SUBS) return [503, {}];
    // 先真发一条，发得出去才算订阅成功；假订阅也就进不来
    try {
      await send(sub, { title: '订阅成功', body: '以后有新文章会这样提醒你', url: SITE + '/' });
    } catch (e) {
      console.error('订阅确认失败', new URL(sub.endpoint).hostname, e.statusCode || e.message);
      return [502, {}];
    }
    writeJson(subFile(sub.endpoint), { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } });
    return [200, {}];
  }

  http.createServer(async (req, res) => {
    let status = 500, out = {};
    try { [status, out] = await handle(req); } catch (e) { console.error('请求出错', e.message); }
    res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(out));
  }).listen(Number(process.env.PORT) || 8099, '127.0.0.1');
}

if (require.main === module) main();
module.exports = { validSub, freshPosts };
