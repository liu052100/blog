---
title: ego lite：给 AI 助手用的浏览器，一篇看懂
cover: /img/covers/ego-lite-intro.webp
date: 2026-11-30 18:30:00
tags:
  - ego lite
  - 浏览器自动化
  - Claude Code
  - Codex
  - AI
categories:
  - 工具
---

让 AI 助手帮你操作网页，最麻烦的从来不是「点按钮」，而是**登录**。ego lite 就是来解决这件事的。

<!-- more -->

## 一句话说清

**ego lite 是一个基于 Chromium（Chrome 同款内核）的浏览器，人能用，AI 助手也能用。**助手在里面的「独立空间」干活，用的是你已经登录好的账号，不会打断你自己正在看的页面。

出品方是 Citro Labs，免费，不需要另外注册账号。它的 `ego-browser` 技能部分是 MIT 开源的。

## 它解决什么问题

以前让 AI 操作网页，常见做法是另开一个全新的空白浏览器。问题是这个浏览器什么都没有：没有你的登录状态，每个网站都得重新登录，遇到验证码、两步验证就卡住。

ego lite 反过来：它就是一个你平时能用的浏览器，登录状态、书签、扩展都可以一键从 Chrome 导入。助手接手时，账号本来就是登录着的。

![两种做法的区别](/images/ego-lite/ego-compare.svg)

## 它是怎么工作的

你不用学任何新东西，只管对助手说话：

![从一句话到网页操作](/images/ego-lite/ego-flow.svg)

1. 你对 Claude Code、Codex 这类助手说：「去某某网站帮我查一下……」；
2. 助手通过 `ego-browser` 这个命令行，驱动 ego lite；
3. ego lite 在一个「任务空间」里打开网页、读取内容、点击、填写；
4. 助手把结果交还给你。

## 「任务空间」是什么

任务空间就是助手专用的一块独立区域：有自己的标签页，默认带着你的登录状态，但和你自己的标签页互不干扰。可以同时开多个，让多个助手并行做不同的事。

![任务空间示意](/images/ego-lite/ego-space.svg)

助手在后台干活，不会抢你的鼠标，也不会切走你正在看的页面。

## 怎么用起来

1. 到官网 [lite.ego.app](https://lite.ego.app/) 下载安装 ego lite，打开后按提示做一次初始设置（可以选择从 Chrome 导入数据）；
2. 开一个新终端，确认命令可用：

   ```bash
   ego-browser nodejs -e "console.log('ego-browser ready')"
   ```

   看到 `ego-browser ready` 就说明可以了；
3. 把 `ego-browser` 技能装进你的助手（Claude Code、Codex、Cursor、Gemini CLI 等都支持），之后对助手说「用 ego-browser 去……」就行。

助手内部执行的是一小段脚本，大致长这样：

```js
const task = await taskSpace("查一下某个页面");   // 开一个任务空间
const page = task.page("p1");                      // 拿到里面的页面
await page.goto("https://example.com");            // 打开网页
console.log(await page.snapshot());                // 读取页面内容的精简快照
```

这里有个小细节：助手读到的是页面的「精简快照」，而不是整页 HTML。有介绍称每页大约只占 200 到 400 个 token（模型读文字的计量单位），所以比较省。

我这边装的是 Windows 版，版本 0.6.4.22。

## 注意事项

- **它用的是你的登录状态。**等于助手能以你的身份操作网站。付款、删除、发送这类不可撤回的操作，让它先问你，别全自动放行。
- **清除 Cookie 或缓存前要看清范围。**有些清除操作会影响整个浏览器档案，不只是助手那一块。
- **还是早期版本。**最初只有 macOS 版，其他系统在陆续跟进，更新很快，可能有毛边。

## 适合谁

- 让助手去需要登录的网站查东西、填表、下载文件的人；
- 同时开多个助手，不想让它们抢同一个浏览器的人。

如果你只是偶尔让助手抓一个不需要登录的公开网页，用不着专门装它。

## 资料来源

- 官网：[lite.ego.app](https://lite.ego.app/)
- 安装和使用说明：ego lite 自带的 `ego-browser` 技能文档
- 功能介绍：[EveryDev.ai](https://www.everydev.ai/tools/ego-lite)、[AiBoss](https://www.aiboss88.com/news/project-ego-lite)
