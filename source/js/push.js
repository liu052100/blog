// 新文章提醒：导航栏的小铃铛（点一下订阅，再点一下取消）+ 文章末尾的订阅提示
(() => {
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const say = text => anzhiyu.snackbarShow(text, false, 6000);
  const TIP = '觉得有用？有新文章时，浏览器会提醒你。';
  let busy = false;

  const getSub = async () => {
    const reg = supported && await navigator.serviceWorker.getRegistration('/');
    return reg ? reg.pushManager.getSubscription() : null;
  };

  const post = async (url, sub) => {
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(sub) });
    if (!res.ok) throw new Error('server ' + res.status);
  };

  const paint = on => {
    const tip = document.getElementById('push-tip');
    if (tip) {
      tip.querySelector('span').textContent = on ? '已开启新文章提醒，下一篇见。' : TIP;
      tip.querySelector('button').hidden = on;
    }
    const a = document.querySelector('#push-button a');
    if (!a) return;
    a.title = on ? '已开启新文章提醒，点击关闭' : '开启新文章提醒';
    a.setAttribute('aria-label', a.title);
    a.setAttribute('aria-pressed', on);
    a.querySelector('path').setAttribute('fill', on ? 'currentColor' : 'none');
  };

  const subscribe = async () => {
    if (await Notification.requestPermission() !== 'granted') {
      return say('没有通知权限。可以点地址栏左边的图标，把“通知”改成允许');
    }
    say('正在开启…');
    let reg, key;
    const newSub = () => reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    let sub;
    try {
      ({ key } = await (await fetch('/push/key')).json());
      await navigator.serviceWorker.register('/sw.js');
      reg = await navigator.serviceWorker.ready;
      sub = await newSub();
    } catch (e) {
      console.error(e);
      return say('浏览器连不上推送服务（国内的 Chrome 很常见），可以换 Edge 或 Firefox 试试');
    }
    // 首次订阅时 Google 偶尔会立刻回 410（订阅不存在）：等 3 秒重试，还不行就换新订阅
    for (let left = 3; ; left--) {
      try {
        await post('/push/subscribe', sub);
        break;
      } catch (e) {
        console.error(e);
        if (!left) {
          await sub.unsubscribe();
          return say('开启失败，请稍后再试');
        }
        say('正在开启，请稍等…');
        await new Promise(done => setTimeout(done, 3000));
        if (left === 2) {
          await sub.unsubscribe();
          try { sub = await newSub(); } catch (err) { console.error(err); return say('开启失败，请稍后再试'); }
        }
      }
    }
    paint(true);
    say('已开启，有新文章会提醒你');
  };

  const toggle = async () => {
    if (!supported) {
      return say(/iPhone|iPad/.test(navigator.userAgent)
        ? 'iPhone 请先点“分享 → 添加到主屏幕”，再从主屏幕打开本站订阅'
        : '这个浏览器不支持通知，可以换 Edge 或 Firefox 试试');
    }
    if (busy) return;
    busy = true;
    try {
      const sub = await getSub();
      if (!sub) return await subscribe();
      await sub.unsubscribe();
      paint(false);
      say('已关闭新文章提醒');
      await post('/push/unsubscribe', { endpoint: sub.endpoint });
    } catch (e) {
      console.error(e);
    } finally {
      busy = false;
    }
  };

  // 文章末尾的订阅提示，已经订阅的人不显示
  const addTip = () => {
    const article = document.querySelector('#post > #article-container');
    if (!article || document.getElementById('push-tip')) return;
    const tip = document.createElement('div');
    tip.id = 'push-tip';
    tip.innerHTML = '<span role="status"></span><button type="button">开启提醒</button>';
    tip.querySelector('button').addEventListener('click', toggle);
    article.after(tip);
    paint(false);
  };

  const mount = () => {
    const dice = document.getElementById('randomPost_button');
    if (!dice || document.getElementById('push-button')) return;
    const div = document.createElement('div');
    div.className = 'nav-button';
    div.id = 'push-button';
    div.innerHTML = '<a class="site-page" role="button" href="javascript:void(0);"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><polyline points="13.7 21 12 21.8 10.3 21"/></svg></a>';
    div.firstChild.addEventListener('click', toggle);
    dice.before(div);
    paint(false);
    getSub().then(s => (s ? paint(true) : addTip())).catch(addTip);
  };

  mount();
  document.addEventListener('pjax:complete', mount); // 主题无刷新跳转会重建导航栏
})();
