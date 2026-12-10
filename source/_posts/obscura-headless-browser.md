---
title: Obscura：省内存的无界面浏览器，适合拿来定时抓数据吗
description: Obscura 是用 Rust 写的无界面浏览器，不依赖 Chrome。这篇整理它的好处和短板、哪些抓取任务适合用它，以及定时脚本怎么避免“没抓到却没人发现”。
cover: /img/covers/obscura-headless-browser.webp
date: 2026-12-10 20:58:00
tags:
  - Obscura
  - 浏览器自动化
  - 爬虫
  - MCP
  - AI
categories:
  - 工具
---

> **说明**：这篇是 2026-12-10 的资料调研，我还没有安装实测。文中的测试数据来自第三方，测的是 0.2.3 和 0.2.6；目前最新版是 0.2.8，部分问题可能已经修好。

[Obscura](https://github.com/h4ckf0r0day/obscura) 是一个用 Rust 写的无界面浏览器，也就是没有窗口、由程序来控制的浏览器。它不用装 Chrome，主要给 AI 和爬虫抓网页用。

我的结论是：**抓不用登录的公开网页可以试试，日常浏览和网页测试不用换成它。**

<!-- more -->

## 它是什么

很多网页的内容要等 JavaScript 跑完才会出来，普通的 HTTP 请求只能拿到一个空壳。常见的办法是在后台开一个 Chrome，但 Chrome 很占内存。

Obscura 自己实现了网页的解析和排版，只借用了 Chrome 的 JavaScript 引擎 V8。它有三种用法：

- **命令行**：一条命令抓一个网页，适合写进脚本
- **接 Playwright 或 Puppeteer**：已有的脚本可以改成连接它
- **MCP**：接进 Claude Code 这类 AI 助手，让 AI 自己打开网页

它免费开源（Apache-2.0），支持 Windows、macOS 和 Linux。

## 好处是省内存，速度不一定快

官方说它打开网页比 Chrome 快 10 倍左右，但第三方测真实网页时没有得到这个结果。下面是 [Gologin 对 0.2.6 的测试](https://gologin.com/blog/obscura-review)（这家公司也卖浏览器产品，数据仅供参考）：

| 测试 | Obscura 完整版 | Obscura 不渲染版 | Chrome 精简版 |
|---|---|---|---|
| 逐个打开 30 个网页 | 90 秒 | 52 秒 | **41 秒** |
| 同时打开 25 个网页 | 11.4 秒 | **2.6 秒** | 3.6 秒 |
| 同时打开 25 个网页的内存峰值 | 2.4 GB | **0.8 GB** | 4.3 GB |

“不渲染版”不做页面排版，所以不能截图，也分不清哪些文字在页面上是隐藏的。

从数据看，**同时抓很多网页时，用不渲染版最划算**。一次只抓几个网页，就看不出优势了。

## 哪些抓取任务适合用它

先看普通 HTTP 请求能不能拿到数据，能拿到就不用浏览器，那样最稳。拿不到再看下面这张表：

| 网站情况 | 用什么 |
|---|---|
| 数据要等 JavaScript 加载，不用登录 | **Obscura 合适** |
| 要登录 | Playwright + Chrome |
| 要点很多按钮、传文件 | Playwright + Chrome |
| 有验证码或很强的反爬 | Obscura 也解决不了，优先找官方接口或数据下载 |
| 要截中文网页 | 先用 Chrome |

后面几种情况不建议用，原因分别是：

- **登录状态会丢**：0.2.6 重启后 cookie 没有保存下来，要重新登录。
- **操作不够可靠**：0.2.6 传文件会失败；[另一份对 0.2.3 的测试](https://jacar.es/en/lightpanda-vs-obscura-headless-browser-benchmark)里，有的按钮点了没生效，也没有报错。
- **反爬能力一般**：用家里的网络测 5 个网站，它过了 2 个，Chrome 过了 3 个。
- **中文截图可能变成方块**：[这个问题](https://github.com/h4ckf0r0day/obscura/issues/606)还没有关闭。它默认不读系统字体，官方文档说可以用 `--font-dir` 指定字体目录，效果我没有验证。

## 定时脚本怎么写

Obscura 一条命令就能抓一页，不用管 Chrome 的启动和退出。下面这个例子把列表里的标题和链接存成 JSON：

```bash
obscura fetch "https://目标网址" --selector ".list" --timeout 60 \
  --eval "JSON.stringify([...document.querySelectorAll('.list a')].map(a => ({标题: a.textContent.trim(), 链接: a.href})))" \
  --output result.json
```

`.list` 要换成目标网页里列表的位置。命令是按官方文档写的，还没有实际跑过。

写好以后，用 Windows 的任务计划程序或 Linux 的 cron 定时运行就行。

定时任务最怕**没抓到却没人发现**，所以脚本里最好做到这几点：

1. **检查结果再保存**：抓到 0 条或者缺字段，就算失败并发通知，不要覆盖上次的好数据。被网站拦截时，拿到的可能也是一个看起来正常的网页，不能只看命令有没有报错。
2. **失败先重试，再换 Chrome**：有人用 0.2.6 抓维基百科[一直超时](https://github.com/h4ckf0r0day/obscura/issues/1510)，同一页用 curl 就正常，所以要留一个备用办法。
3. **固定版本**：它更新很快，升级前先拿自己要抓的网站试一遍。
4. **控制频率**：看清网站的使用规定，别抓得太勤。

## 小结

如果每天只抓几个到几十个网页，用熟悉的 Playwright + Chrome 就够了。等到要同时抓很多公开网页、内存不够用的时候，再换 Obscura 会更划算。

参考：[Obscura 项目主页](https://github.com/h4ckf0r0day/obscura)、[Gologin 的测试](https://gologin.com/blog/obscura-review)、[jacar.es 的对比测试](https://jacar.es/en/lightpanda-vs-obscura-headless-browser-benchmark)
