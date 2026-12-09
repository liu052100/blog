---
title: 让 AI 画出好看的页面和架构图：awesome-design-md 与 Archify 调研
cover: /img/covers/design-md-archify.webp
date: 2026-12-09 18:00:00
tags:
  - DESIGN.md
  - Archify
  - 架构图
  - AI 设计
  - Claude Code
categories:
  - 工具
---

让 AI 写代码已经很顺手了，但只要涉及“好不好看”，结果常常让人失望：页面千篇一律，架构图要么是一团 Mermaid 线，要么得自己去 draw.io 里拖。最近 GitHub 上很火的两个项目，正好各解决一半：**awesome-design-md** 管页面风格，**Archify** 管架构图。

<!-- more -->

> 数据截至 2026-12-09。两个项目我都读了源码仓库和官方文档，但**都还没有在自己的项目里长期使用过**，下文的效果描述以官方资料为准。

## 一、先说背景：DESIGN.md 是什么

AI 写界面难看，根本原因是**它不知道你想要什么风格**。“做成高级感的”“参考 Vercel”这种一句话提示太模糊，每次结果都不一样。

现在业界的做法，是把风格写成一份专门给 AI 读的 Markdown 文件，和 `AGENTS.md`（或 `CLAUDE.md`）并列放在项目根目录：

| 文件 | 给谁看 | 写什么 |
|---|---|---|
| `AGENTS.md` / `CLAUDE.md` | 编程助手 | 项目怎么构建、有什么规矩 |
| `DESIGN.md` | 设计 / 编程助手 | 项目应该长什么样 |

这个格式来自 Google 的 AI 设计工具 Stitch。2026 年 4 月，Google 把规范开源成了 [google-labs-code/design.md](https://github.com/google-labs-code/design.md)（Apache-2.0，目前约 3 万星，还在 alpha 阶段）。它的核心设计是**两层**：

- **YAML 设计变量**：颜色、字号、圆角、间距，给 AI 精确的数值；
- **Markdown 说明**：为什么这么设计、什么场景用哪个颜色，给 AI 判断依据。

官方示例是这样的：

```md
---
name: Heritage
colors:
  primary: "#1A1C1E"
  tertiary: "#B8422E"
  neutral: "#F7F5F2"
typography:
  h1:
    fontFamily: Public Sans
    fontSize: 3rem
rounded:
  md: 8px
---
## Colors
- **Primary (#1A1C1E):** Deep ink for headlines and core text.
- **Tertiary (#B8422E):** "Boston Clay" — the sole driver for interaction.
```

官方还提供了命令行工具，能检查格式、找出断掉的变量引用、校验 WCAG 对比度，以及比较两个版本的差异：

```bash
npx @google/design.md lint DESIGN.md
npx @google/design.md diff DESIGN.md DESIGN-v2.md
```

## 二、awesome-design-md：130 多份现成的网站风格

**仓库**：[VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md)　**协议**：MIT　**星数**：约 13.8 万（2026-03 创建，本周新增 7 千多）

自己从零写 DESIGN.md 门槛不低。这个仓库做的事，就是**从知名网站反推出现成的 DESIGN.md**，拿来就能用。

### 收录了什么

按 README 的分类统计，共 133 个网站（仓库里有 134 个目录）：

| 类别 | 数量 | 例子 |
|---|---|---|
| AI 平台 | 23 | Claude、OpenAI、DeepSeek、Gemini、Ollama、Perplexity |
| 开发工具 | 18 | Vercel、Cursor、GitHub、Tailwind、Raycast、Warp |
| 后端与运维 | 18 | 数据库、云服务、监控类产品 |
| 媒体与消费科技 | 19 | — |
| 效率 SaaS | 15 | — |
| 金融科技 | 13 | — |
| 设计工具、汽车、电商、企业服务 | 25 | — |
| 复古网页 | 2 | Dell（1996）、Nintendo（2001） |

### 一份文件里有什么

以 Claude 那份为例，正文分成这些章节：概览、颜色（品牌色 / 背景 / 文字 / 语义色）、字体（字体族、字号层级、使用原则、**替代字体**）、布局与间距、阴影与层级、圆角、配图风格、组件（导航、按钮、卡片、表单、标签、筛选、页脚）、**该做与不该做**、响应式断点、**迭代指南**、**已知缺口**。

我觉得最有价值的是这三块：

**1.「不该做」清单**：直接告诉 AI 哪些是禁区。比如 Claude 那份写着：

> - 不要用冷灰或纯白做背景，奶油色才是品牌。
> - 衬线标题不要加粗，700 字重显得浮夸，系统一律用 400。
> - 不要到处用珊瑚色，只在主按钮和整块的强调卡片上用。

这类约束恰恰是 AI 最容易违反的，比“请做得高级一点”有用得多。

**2. 迭代指南**：教 AI 怎么改，比如“一次只改一个组件”“永远引用变量，不要直接写色值”。

**3. 已知缺口**：坦白说明哪些没提取到。比如 Claude 的标题字体是商业授权字体，网页上用不了，文档里给了替代方案；动画时长、表单报错状态等也不在范围内。

### 怎么用

最简单的用法只有两步：

1. 把某个网站的 `DESIGN.md` 复制到项目根目录；
2. 告诉 AI：“按 DESIGN.md 的规范做这个页面。”

注意，仓库里的条目正在逐步迁移到它的配套网站 [getdesign.md](https://getdesign.md)：网站上有色板和组件预览、深色模式版本，还能通过 MCP 或命令行直接装进 AI 工具。

### 优点和注意事项

**优点**

- 门槛极低：一个 Markdown 文件，任何 AI 助手都能读，不绑定工具；
- 比一句话提示具体得多：几十个语义化颜色、完整字号表、组件状态都写清楚了；
- 适合当“风格菜单”：先挑几份看预览，确定方向再动手。

**注意事项**

- **这是解读，不是官方设计系统。** 文件名就叫 `Vercel-Inspired-design-analysis`，网站上也写明“独立分析，与该品牌无关”。颜色是从网页里抽出来的，可能有偏差。
- **商用别照搬。** 拿某个品牌的整套外观做自己的产品，有商标和品牌形象方面的风险。比较稳妥的做法是当起点，再改成自己的风格。
- **有商业成分。** 配套网站有付费 Pro 版、私人定制和赞助位，仓库 README 也在引流。

### 推荐用法

```
挑 2～3 份风格接近的底稿 → 让 AI 合并、改成你自己的 DESIGN.md
→ 用 npx @google/design.md lint 检查 → 之后每个页面都按它来做
```

DESIGN.md 最大的价值不在第一个页面，而在**第十个页面还和第一个风格一致**，换一个 AI 助手也能接着做。

## 三、Archify：一句话生成可交互的架构图

**仓库**：[tt-a1i/archify](https://github.com/tt-a1i/archify)　**协议**：Apache-2.0　**星数**：约 10.7 万（2026-04 创建）　**当前版本**：v3.3.5（2026-12-06）

Archify 是一个装进 AI 编程助手的**技能**（支持 Claude Code、Codex、Cursor、OpenCode、GitHub Copilot 等）。你描述一下系统，或者让它读代码库，它就会生成一个**可交互的单文件 HTML 架构图**。

下面是官方用它分析一个开源项目 [mco-org/mco](https://github.com/mco-org/mco) 得到的运行时架构图：

![Archify 生成的 MCO 运行时架构图](/images/archify-mco-runtime.webp)

（[在线打开这张图](https://archify.si/cases/mco-runtime.architecture.html?theme=dark&present=1)，可以点节点、追路径。）

### 它和“让 AI 写 Mermaid”有什么不同

作者明确说：Archify 不是画图编辑器，也不是 Mermaid 的皮肤，而是**用来沟通的图**。工作流程是这样的：

| 步骤 | 做什么 |
|---|---|
| 生成 | AI 先写一份**带类型的 JSON 源文件**，而不是直接画图 |
| 校验 | 内置校验器检查结构、布局、连线、标签遮挡；失败时返回机器可读的修复建议，AI 最多自动修两轮 |
| 预览（可选） | 本机预览模式监听 JSON，只有校验通过才刷新，失败时保留上一版 |
| 交付 | 新图全部检查通过后，才替换旧文件 |
| 迭代 | 说“加个 Redis”“把认证挪到左边”，只改对应部分，其他布局不动 |

这种“先出中间格式、校验通过再出图”的做法，是它比直接让 AI 画图靠谱的关键：线不会乱穿，标签不会互相遮挡，改一处也不会把整张图重新洗牌。

### 支持 10 种图

| 类型 | 适合 |
|---|---|
| 架构图 | 组件、服务、存储、信任边界 |
| 工作流 | CI/CD、审批、工具调用、运维手册 |
| 时序图 | API 调用、缓存回源、认证流程 |
| 数据流 | 数据管道、数据血缘、个人信息流向 |
| 生命周期 | 状态、重试、等待、终止 |
| ERD | 数据库表、字段、主外键 |
| 类图 | 类、接口、继承关系 |
| 树 | 仓库目录、模块层级 |
| 时间线 | 故障复盘、发布历史 |
| 瀑布图 | 一次请求或一次 Agent 运行的耗时分布 |

### 几个亮眼的功能

- **代码库诊断**：读仓库后画出依赖星图和可旋转的 3D 模型，标出循环依赖、高耦合模块、复杂度热点、分层违规，每一项都能链接到源码。
- **源码证据**：要求的话，架构图上的节点会标 `SRC n`，点开能看到对应的文件和行号，固定在某个 commit 上。
- **一页式解答**：比如问“P99 从 80ms 涨到 600ms，平均值几乎没变，可能是什么原因”，它会生成结论在前、每个问题一个面板、配图表和来源的单页报告。
- **PR 讲解与架构对比**：重要的 diff 会给出变更前后的架构对比图，可以按故事模式播放，并导出视频。
- **交互操作**：`/` 搜索节点，选中后看上下游，`R` 追踪路径，`F` 进入演示模式，`S` 切换视觉风格，`T` 切换深浅色，`E` 导出 PNG/WebP/JPG 或视频。
- **支持中文界面**：在 JSON 里设置 `meta.locale: "zh-CN"`。

### 怎么装、怎么用

可以直接让 AI 自己装：

```text
Install Archify for me by reading https://raw.githubusercontent.com/tt-a1i/archify/main/llms.txt
```

也可以用命令只装给 Claude Code：

```bash
npx -y skills@latest add https://archify.si --skill archify --skill archify-pr \
  --agent claude-code --global --copy --yes
```

装好后，用一句话描述就能出图：

```text
用 Archify 画：浏览器调用 API，API 先查 Redis，缓存未命中再查 PostgreSQL 并回填缓存。
```

在代码仓库里，可以这样要求：

```text
分析这个仓库，用 Archify 画一张高层运行时架构图。
只放 8～12 个核心组件、一条主路径、外部依赖和信任边界，细节放进卡片里，不要加太多连线。
```

### 注意事项

- 默认会装一个配套技能 `archify-pr`，准备提交 PR 时，如果改动比较大会主动提议画图，不想要可以关掉。
- 它会定期访问一个固定地址检查新版本，**只提醒、不自动下载**。
- 输出是单个 HTML 文件（接近 1MB），适合分享和演示；如果要写进 README、跟代码一起做版本管理，Mermaid 这类纯文本格式更合适。

## 四、怎么选：和其他画图方式对比

| 方式 | 输出 | 适合 |
|---|---|---|
| **Archify** | 可交互的 HTML，可导出图片和视频 | 给人讲架构、技术汇报、写博客、代码库体检 |
| **Mermaid** | 嵌在 Markdown 里，GitHub、Hexo 能直接渲染 | README 和技术文档，跟代码一起做版本管理 |
| **Figma / FigJam** | 可编辑的白板 | 需要和同事一起拖拽修改 |
| **draw.io** | 手工绘制 | 对排版有特殊要求、愿意自己动手 |

我的组合是：先让 AI 用代码索引工具（比如 CodeGraph）读懂项目，再用 Archify 画出来；要写进文档时，让 AI 同时输出一份 Mermaid。

## 五、总结

两个项目背后是同一个趋势：**用“写给 AI 看的 Markdown 或结构化数据”代替一句话提示**。

- **awesome-design-md** 把“好看”变成一份可以复用、可以检查的规范，解决的是**页面风格一致**的问题；
- **Archify** 把“画图”变成“生成数据，校验，再渲染”，解决的是**图的可靠性和可交互**问题。

如果你也经常让 AI 写界面或者画架构图，这两个都值得试一下：前者零成本，下载一个文件就能用；后者一行命令装进 AI 助手。

---

参考资料：

- [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md)、[getdesign.md](https://getdesign.md)
- [google-labs-code/design.md](https://github.com/google-labs-code/design.md)（DESIGN.md 官方规范）
- [tt-a1i/archify](https://github.com/tt-a1i/archify)、[Archify 在线示例](https://archify.si/gallery.html)
