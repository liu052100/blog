---
title: MarkItDown：把 Office 和 PDF 交给 AI 之前，先转成 Markdown
cover: /img/covers/markitdown-intro.webp
date: 2026-12-09 10:00:00
tags:
  - MarkItDown
  - MCP
  - Claude Code
  - AI
categories:
  - 工具
---

想让 AI 读一份 Word、Excel 或 PDF，常常卡在第一步：文件它读不进去，或者读进去了表格全乱。微软开源的 [MarkItDown](https://github.com/microsoft/markitdown) 就是解决这一步的。

<!-- more -->

## 一句话说清

MarkItDown 是一个 Python 工具，把各种文件转成 Markdown，**给 LLM 和文本分析程序读**。它会保留标题、列表、表格、链接这些结构；Markdown 又是大模型最熟悉的格式，还省 token。

注意它的定位：输出是给机器读的，不是做精美排版给人看的。

![各种文件经 MarkItDown 转成 Markdown，再交给 AI](/images/markitdown-intro/convert.webp)

## 能转什么

| 类别 | 格式 |
|---|---|
| Office | Word、Excel（含老 `.xls`）、PowerPoint、Outlook `.msg` |
| PDF | 有文字层的 PDF（扫描件见下文「限制」） |
| 网页与文本 | HTML、CSV、JSON、XML、EPub |
| 压缩包 | ZIP，逐个转换里面的文件 |
| 多媒体 | 图片（EXIF、可调 LLM 写描述）、音频（EXIF、语音转写）、YouTube 字幕 |

## 怎么用

需要 Python 3.10～3.14，建议放在虚拟环境里：

```bash
pip install 'markitdown[all]'

markitdown 需求文档.docx -o 需求文档.md
markitdown 报表.xlsx > 报表.md
```

只要部分格式也可以按需装，比如 `pip install 'markitdown[pdf,docx,pptx]'`。

Python 里调用：

```python
from markitdown import MarkItDown

md = MarkItDown()
print(md.convert("test.xlsx").markdown)
```

### 接进 AI 助手：markitdown-mcp

仓库里还有一个 `markitdown-mcp` 包，提供一个 MCP 工具 `convert_to_markdown(uri)`，支持 `file:`、`http(s):`、`data:` 地址。装好后接进 Claude Code、Claude Desktop 这类支持 MCP 的客户端，对话里丢个文件路径，AI 就能自己读。

![丢个文件路径，markitdown-mcp 转换，AI 自己读](/images/markitdown-intro/mcp.webp)

```bash
pip install markitdown-mcp
markitdown-mcp            # 默认走 STDIO
```

## 日常工作里能干什么

1. **让 AI 读懂办公文档**：需求文档、接口说明 PDF、报价表、汇报 PPT，转完直接让 AI 分析、总结、对照着写代码。这是最立竿见影的用法。
2. **批量整理成知识库**：把一个目录（连同 ZIP）的历史文档统一转成 `.md`，之后能 grep、能进 git 管版本，也方便切块做 RAG 检索。
3. **Excel 交给 AI 核对**：表格转成 Markdown 表后，AI 能准确读懂行列，适合对照字段清单、数据字典，或者根据表格规格生成 SQL、配置。
4. **文档版本比对**：两版合同或方案都转成 `.md`，`git diff` 一眼看出改了哪里，比在 Word 里比清楚。
5. **邮件整理**：Outlook `.msg` 也能转，可以让 AI 从邮件里提需求、列待办。
6. **单据字段抽取（要用 Azure）**：接上 Azure Document Intelligence 或 Content Understanding 后，能把发票金额、日期、合同条款等结构化字段输出成 YAML 头。
7. **录音转文字**：内置的是基础音频转写；视频要靠 Azure Content Understanding。

## 限制和注意事项

![有文字层的 PDF 能读，扫描件要 OCR](/images/markitdown-intro/scan.webp)

- **扫描件读不出字。** 内置转换只抽 PDF 的文字层。扫描件或文档里的图片文字，要装 `markitdown-ocr` 插件（调用 GPT-4o 这类视觉模型做 OCR），或者走 Azure。
- **注意数据会不会出本机。** 内置转换器全部本地运行；但图片描述、语音转写、OCR 插件和 Azure 都会把内容发到云端。处理公司文件前先确认合规，只想本地跑就只装需要的可选依赖。
- **安全。** 它以当前进程的权限读文件、访问网络；MCP 服务没有鉴权。只给自己本机用，别把服务绑到 `0.0.0.0` 对外开放。官方也建议用最窄的接口，比如只读本地文件就调 `convert_local()`。
- **复杂排版会丢。** 合并单元格、复杂版式、页眉页脚效果一般。它的目标是让 AI 读懂内容，不是格式互转。

## 小结

如果你经常需要把 Office、PDF 文件交给 AI 处理，MarkItDown 是很省事的一环：装上 `markitdown-mcp` 接进 AI 助手，基本就够用了。批量建知识库、接 Azure 抽字段，等有需要再加。

参考：[MarkItDown README](https://github.com/microsoft/markitdown)、[markitdown-mcp README](https://github.com/microsoft/markitdown/tree/main/packages/markitdown-mcp)
