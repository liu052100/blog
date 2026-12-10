---
title: mattpocock/skills 调研：用 27 个小技能，管住 AI 写代码的四种翻车
cover: /img/covers/mattpocock-skills-guide.webp
date: 2026-12-09 20:50:00
tags:
  - Agent Skills
  - Claude Code
  - Codex
  - TDD
  - AI 编程
categories:
  - 工具
---

让 AI 写代码，翻车的样子其实就那么几种：做出来的不是你要的；解释一大堆你看不懂；代码跑不起来；跑起来了但越改越乱。[mattpocock/skills](https://github.com/mattpocock/skills) 就是冲着这四种情况来的。

<!-- more -->

> 数据截至 2026-12-09。我读了仓库文档、主要技能的原文和几条讨论最多的 issue。**没有拿它完整跑过一个项目**，所以本文讲的是它怎么设计，不是效果测评。

## 一句话说清

它是 TypeScript 讲师 Matt Pocock 公开的一套日常自用技能，本质是一批 Markdown 文件，告诉 AI 助手“遇到这类事该按什么步骤做”。MIT 协议，2026 年 2 月创建，目前约 34.4 万星，最新版 v1.3.2。Claude Code、Codex、Copilot、Gemini CLI 等都能装。

同类的 GSD、BMAD、Spec-Kit 会接管整个开发流程。作者认为这样会让人失去控制权，流程本身出了问题也难查，所以他反过来：**每个技能都很小，能单独用，也鼓励你直接改**。

## 它针对的四种翻车

| 翻车现场 | 作者的药方 | 对应技能 |
|---|---|---|
| 做出来的不是我要的 | 动手前先让 AI 追问你 | `grill-me`、`grill-with-docs` |
| AI 太啰嗦，术语对不上 | 建一份项目词汇表 | `domain-modeling` |
| 代码跑不起来 | 先有反馈，再写代码 | `tdd`、`diagnosing-bugs` |
| 代码越写越烂 | 持续关心模块设计 | `codebase-design`、`improve-codebase-architecture` |

## 三个最值得看的设计

### 1. 追问：让 AI 先采访你

![追问：一轮问一层，直到每个分支都有答案](/images/mattpocock-skills/grill.webp)

作者说 `grill-me` 和 `grill-with-docs` 是他最受欢迎的技能。它们背后的 `grilling` 原文很短，规则却很讲究：

- **按轮提问**：把方案看成一棵决策树，每轮只问“前提已经定了、现在就能答”的问题，依赖其他答案的留到下一轮；
- **每题自带推荐答案**：同意就回“是”；
- **事实自己查，决定才问人**：能从代码里查到的，不许拿来问你；
- **你确认之前不许动手**。

两者的区别：`grill-with-docs` 会顺手把术语写进 `GLOSSARY.md`，把重要决定写成 ADR（架构决策记录）；`grill-me` 什么都不存，适合跟代码无关的事。

### 2. 查 bug：没有会变红的命令，不许猜

![查 bug：先造一个按下去就变红的按钮](/images/mattpocock-skills/bug.webp)

AI 查 bug 最常见的毛病，是翻几眼代码就开始猜原因。`diagnosing-bugs` 的要求是：**先造出一条命令，能稳定重现这个 bug**。这条命令要在秒级跑完、每次结果一致、AI 能自己跑。造不出来就停下说明，不准往下猜。

有了它，后面就按部就班：

1. 重现，并缩到最小场景；
2. 列 3～5 个假设，每个都要能被证伪；
3. 一次只改一个变量去验证；
4. 先写回归测试，再修；
5. 清掉调试日志。

### 3. 评审：两个问题分开问

`code-review` 会同时派两个子助手：

- **规范**：代码写得合不合规矩？
- **需求**：做的是不是当初要的东西？

两份报告并排给你，**故意不合并、不排总名次**。代码漂亮但做错了功能，或者功能对但写得乱，混在一起很容易互相掩盖。

## 串起来怎么用

![主流程：追问、规格、拆票、实现、评审](/images/mattpocock-skills/flow.webp)

| 步骤 | 技能 | 做什么 |
|---|---|---|
| 追问 | `/grill-with-docs` | 把想法问清楚 |
| 规格 | `/to-spec` | 把对话整理成规格 |
| 拆票 | `/to-tickets` | 拆成小任务，标明谁挡着谁 |
| 实现 | `/implement` | 一张票一张票做，尽量用 TDD |
| 评审 | `/code-review` | `/implement` 收尾时自动调用 |

几个用法上的要点：

- **小活不用走全程**：一个会话能做完的，追问完直接 `/implement`。
- **前三步别清上下文**，让规格和任务建立在同一次讨论上；之后每张票开新会话。
- **拆票要竖着切**：每张票都打通数据库、接口、界面，能单独演示，而不是“先做完所有表”。
- **想并行**就用 `/implement-spec`，它会派多个子助手，各用各的 worktree。
- **记不住**就用 `/ask-matt`，它专门告诉你该用哪个。

## 27 个技能速查

区别在于谁能触发：**手动**的只有你输入命令才会跑；**自动**的 AI 觉得合适时也会自己用。这样分是为了省上下文：常驻的只有 11 个自动技能的简介，总共约 2.3KB。

| 用途 | 手动（16 个） | 自动（11 个） |
|---|---|---|
| 想清楚 | `grill-me`、`grill-with-docs`、`wayfinder`、`to-questionnaire` | `grilling`、`domain-modeling`、`research`、`prototype` |
| 做出来 | `to-spec`、`to-tickets`、`implement`、`implement-spec` | `tdd`、`codebase-design` |
| 查和审 | `triage`、`retro`、`improve-codebase-architecture` | `diagnosing-bugs`、`code-review`、`pr` |
| 日常 | `ask-matt`、`setup-matt-pocock-skills`、`handoff`、`teach`、`wait-what` | `wizard`、`writing-for-agents` |

两个容易被忽略的小工具：`wait-what`，AI 说的话没听懂时用，让它换简单的话重讲；`retro`，做完活复盘，能用自动检查拦住的错误就不写成规矩。

## 安装

Claude Code：

```bash
claude plugin install mattpocock-skills@claude-plugins-official
```

Codex：

```bash
codex plugin marketplace add mattpocock/skills
codex plugin add mattpocock-skills@mattpocock
```

想自己改内容，就用 `npx skills@latest add mattpocock/skills`，它会把文件复制到项目里。**插件和复制二选一**，都装会出现两份。

装完在每个仓库里跑一次 `/setup-matt-pocock-skills`，告诉它任务记在哪：GitHub、GitLab，或者本地 Markdown。

## 装之前要知道的坑

- **和 Claude Code 自带命令重名。** `code-review` 会撞名（[#483](https://github.com/mattpocock/skills/issues/483)），手动用时写全名 `/mattpocock-skills:code-review`。作者还建议设置 `"disableBundledSkills": true`，但这会关掉 Claude Code 所有自带技能，想清楚再开。
- **官方市场版本会滞后。** 有人反映一直停在旧版（[#1164](https://github.com/mattpocock/skills/issues/1164)），原因是官方市场锁了版本。急着用新版，就从作者自己的市场装。
- **追问可能很多。** 有人被[一口气问了 200 个问题](https://github.com/mattpocock/skills/issues/44)，作者明确不设上限。嫌烦就说“差不多了，收尾”，或者在 `CLAUDE.md` 里加一句 `When grilling, ask one question at a time.`
- **追问的结论可能传丢。** 从追问到规格、拆票、实现，一些约束会被稀释，这个问题还没解决（[#341](https://github.com/mattpocock/skills/issues/341)）。拆完票最好自己核对一遍关键要求。
- **它不听需求。** 不收新技能，也不加配置项，作者的态度是：这就是 Markdown，自己改。

## 适合谁

- **适合**：要长期维护的项目，需求说不太清楚的功能，反复出现的疑难 bug。
- **不太适合**：一次性小脚本、改个文案。走完整流程比活本身还费时间。

如果只想先试一个，我建议从 `/grill-with-docs` 开始：下次做新功能前先让它问你一轮，成本最低，也最容易看出这套东西对不对你的胃口。

---

参考资料：[mattpocock/skills](https://github.com/mattpocock/skills)、[SCOPE.md](https://github.com/mattpocock/skills/blob/main/SCOPE.md)（作者的收录标准）、[CHANGELOG](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md)
