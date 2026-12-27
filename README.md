# QQ Chat Exporter for Mac

**还记得集合地点在北门，忘了是几点？** 打开保存好的聊天记录，搜「北门」，点开那句话，前后几条消息就能一起看。

**[下载离线阅读器](https://github.com/YifanLiu-AI/mac-qq-exporter/raw/refs/heads/main/Reader.html)** · [下载 Mac 导出工具](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/v5.5.64-macos) · [选哪种格式](#选哪种格式) · [常见问题](#常见问题)

[![阅读器与文件校验测试](https://github.com/YifanLiu-AI/mac-qq-exporter/actions/workflows/verify.yml/badge.svg)](https://github.com/YifanLiu-AI/mac-qq-exporter/actions/workflows/verify.yml) [![Mac 版 v5.5.64](docs/badges/version.svg)](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/v5.5.64-macos) [![macOS arm64](https://img.shields.io/badge/macOS-Apple%20Silicon-24292f)](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/v5.5.64-macos) [![实验性](https://img.shields.io/badge/status-experimental-b36b00)](https://github.com/YifanLiu-AI/mac-qq-exporter/issues)

[![点开含有北门的群聊消息，前一句在问集合时间，后一句在说怎么走。画面使用虚构示例。](docs/demos/reader.png)](examples/outing.json)

## 已经有导出文件

1. 下载上面的 **Reader.html**，用桌面浏览器打开。看到源代码时，把文件另存为 `Reader.html` 再双击打开。
2. 点 **试试示例「北门」**。同一个地点出现了两次。把日期选为 2026 年 4 月 17 日，能找到「明天早上 8:30」那条约定。
3. 点 **打开文件**，选择自己的 TXT 或 JSON。可以搜关键词、昵称或表情，点一条结果往前或往后读。想换一个文件时，直接再选一次。

阅读器只在当前页面处理文件，关闭或点 **清空** 后就能从头开始。它可以在没有 QQ 的电脑上使用。文件本身还在原处。

| 可以打开的文件 | 识别方式 |
|---|---|
| [TXT 示例](examples/outing.txt) | 带「时间」「内容」的分段记录保留消息里的换行。普通文本按非空行显示。 |
| [JSON 示例](examples/outing.json) | 消息数组，或包含 `messages` 数组的对象。支持 `content.text`、`text` 和 `message` 等文字字段。 |

每次读取一份 UTF-8 文件，最多 16 MiB、5 万条。更大的文件可以先按月份拆开。时间戳按本机时区显示，带日期的原文沿用原来的日期。图片和附件只显示文字标记，想看原图可以选带资源的 HTML 导出。

## 还需要从 Mac 导出

仓库提供了适用于 Apple 芯片 Mac 的实验版导出工具，包含 QQ Chat Exporter 和启动器。


1. 在 Mac 左上角的苹果菜单里点「关于本机」。芯片名称以 M 开头的 Mac 可以使用这个版本。
2. 打开[下载页](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/v5.5.64-macos)，在 **Assets** 里选 `NapCat-QCE-macOS-arm64-v5.5.64-release.tar.gz`。名字带 `Source code` 的两个文件是源码包。
3. 解压后，保留完整的 `NapCat-QCE-macOS-arm64/` 文件夹。按下载页的说明放好 `QCE Launcher.app`。这是实验版，启动前请核对来源并留意 macOS 的安全提示。

## 选哪种格式

| 你想做什么 | 推荐格式 | 怎么看 |
|---|---|---|
| 以后像翻聊天窗口一样重读 | HTML | 用浏览器打开。移动文件时把配套的资源文件夹一起带走。 |
| 按日期、发言人整理记录 | Excel | 用 Numbers 或 Excel 筛选和排序。 |
| 快速找出一句话 | TXT | 在阅读器里搜关键词，也可以用文本编辑器按 `⌘ F`。 |
| 按人名和日期筛选 | JSON | 用阅读器查找上下文，保留原来的消息结构。 |

建议先选几条自己有权保存的消息试一下，确认时间、文字和附件都能正常打开，再导出更长的记录。分享文件前记得检查里面的个人信息。

## 常见问题

**下载到一半中断了，怎么判断文件是否完整？**

用 Mac 自带的终端运行下面这行。假如文件放在别处，可以把文件拖进终端替换路径。

```bash
shasum -a 256 "$HOME/Downloads/NapCat-QCE-macOS-arm64-v5.5.64-release.tar.gz"
```

`v5.5.64-macos` 的附件是 48,652,894 字节。输出开头的字符应与下方一致。

```text
34d4556c093b632a2056d471979b4c9ef9dbaea5b3c2aac2e2720298331d15a0
```

**扫码后页面没有跳转怎么办？**

这是[已知问题 #1](https://github.com/YifanLiu-AI/mac-qq-exporter/issues/1)。反馈时带上系统、芯片、QQ 和导出工具的版本号，截图里请遮住二维码、账号和聊天内容。

<details>
<summary>复现阅读器、跑测试和校验下载文件</summary>

准备 Python 3.12 和 Node.js 24，在项目根目录运行下面一行。无需安装第三方包，也不会打开 QQ。

```bash
python3 -B tools/check.py
```

脚本先比对阅读器和源码，再跑 8 项附件校验测试和 8 项消息解析测试。两个测试组都通过时，分别能看到 `OK` 和 `pass 8`。Apple 芯片的 Mac 可以本地复跑同一条命令。[云端检查](https://github.com/YifanLiu-AI/mac-qq-exporter/actions/workflows/verify.yml)覆盖 Linux 与 Intel Mac。

修改 [页面](reader/index.html)、[解析器](reader/archive.cjs)、[交互](reader/reader.js) 或[样式](reader/reader.css) 后，执行 `python3 tools/build_reader.py` 重新生成单文件。格式样例参考上游的 [TXT 导出器](https://github.com/shuakami/qq-chat-exporter/blob/master/qq-chat-export-core/src/text_exporter.rs) 和 [JSON 导出测试](https://github.com/shuakami/qq-chat-exporter/blob/master/qq-chat-export-core/tests/exporters.rs)。[场景和验收](docs/PRD.md)列出手动检查步骤。

如果你检出了仓库，可以用 Python 3.9+ 自动比对文件长度与 SHA-256。

```bash
python3 tools/verify_release.py "$HOME/Downloads/NapCat-QCE-macOS-arm64-v5.5.64-release.tar.gz"
```

匹配返回 0，文件内容不同返回 1，路径或读取错误返回 2。校验器只读取压缩包。它能判断文件是否与本次发布一致，签名和运行兼容性需另行确认。

</details>

这个仓库提供 macOS 运行包。[NapCatQQ](https://github.com/NapNeko/NapCatQQ) 和 [qq-chat-exporter](https://github.com/shuakami/qq-chat-exporter) 提供核心功能，相关组件沿用各自的许可。
