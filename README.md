# QQ Chat Exporter for Mac

想把一个群聊存成能翻阅的网页，或者把聊天记录整理成表格？这个 Mac 版把 QQ Chat Exporter 和启动器打在一起，适用于搭载 Apple 芯片的 Mac。

**[下载 Mac 版](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/v5.5.64-macos)** · [选哪种格式](#选哪种格式) · [常见问题](#常见问题)

[![校验器测试](https://github.com/YifanLiu-AI/mac-qq-exporter/actions/workflows/verify.yml/badge.svg)](https://github.com/YifanLiu-AI/mac-qq-exporter/actions/workflows/verify.yml) [![Release](https://img.shields.io/github/v/release/YifanLiu-AI/mac-qq-exporter)](https://github.com/YifanLiu-AI/mac-qq-exporter/releases) [![macOS arm64](https://img.shields.io/badge/macOS-Apple%20Silicon-24292f)](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/v5.5.64-macos) [![实验性](https://img.shields.io/badge/status-experimental-b36b00)](https://github.com/YifanLiu-AI/mac-qq-exporter/issues)

## 从下载到打开

1. 在 Mac 左上角的苹果菜单里点「关于本机」。芯片名称以 M 开头的 Mac 可以使用这个版本。
2. 打开[下载页](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/v5.5.64-macos)，在 **Assets** 里选 `NapCat-QCE-macOS-arm64-v5.5.64-release.tar.gz`。名字带 `Source code` 的两个文件是源码包。
3. 解压后，保留完整的 `NapCat-QCE-macOS-arm64/` 文件夹。按下载页的说明放好 `QCE Launcher.app`。这是实验版，启动前请核对来源并留意 macOS 的安全提示。

## 选哪种格式

| 你想做什么 | 推荐格式 | 怎么看 |
|---|---|---|
| 以后像翻聊天窗口一样重读 | HTML | 用浏览器打开。移动文件时把配套的资源文件夹一起带走。 |
| 按日期、发言人整理记录 | Excel | 用 Numbers 或 Excel 筛选和排序。 |
| 快速找出一句话 | TXT | 用文本编辑器打开，按 `⌘ F` 搜索。 |
| 交给自己的程序处理 | JSON | 保留结构化字段，方便后续统计。 |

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
<summary>给开发者的文件校验与测试</summary>

如果你检出了仓库，可以用 Python 3.9+ 自动比对文件长度与 SHA-256。

```bash
python3 tools/verify_release.py "$HOME/Downloads/NapCat-QCE-macOS-arm64-v5.5.64-release.tar.gz"
python3 -m unittest discover -s tools -v
```

匹配返回 0，文件内容不同返回 1，路径或读取错误返回 2。校验器只读取压缩包。它能判断文件是否与本次发布一致，签名和运行兼容性需另行确认。

</details>

这个仓库提供 macOS 运行包。[NapCatQQ](https://github.com/NapNeko/NapCatQQ) 和 [qq-chat-exporter](https://github.com/shuakami/qq-chat-exporter) 提供核心功能，相关组件沿用各自的许可。
