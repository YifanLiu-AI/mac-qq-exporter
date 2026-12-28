# QQ Chat Exporter for Mac

**在 Apple 芯片的 Mac 上，把自己的 QQ 聊天记录保存成日后还能打开的文件。** 想保留图文排版可以选 HTML，想查找某一段对话可以选 TXT 或 JSON，需要做表格整理时可以选 Excel。

[![Mac 版 v5.5.64](docs/badges/version.svg)](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/v5.5.64-macos)
[![macOS arm64](https://img.shields.io/badge/macOS-Apple%20Silicon-24292f)](docs/PRD.md)
[![实验版](https://img.shields.io/badge/status-experimental-b36b00)](https://github.com/YifanLiu-AI/mac-qq-exporter/issues)
[![文件校验与阅读测试](https://github.com/YifanLiu-AI/mac-qq-exporter/actions/workflows/verify.yml/badge.svg)](https://github.com/YifanLiu-AI/mac-qq-exporter/actions/workflows/verify.yml)

[版本记录](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/v5.5.64-macos) · [选导出格式](#选导出格式) · [检查备份](#检查备份) · [离线阅读](#重读以前的消息) · [复现测试](docs/REPRODUCE.md)

## Mac 发行版

这个仓库维护 QQ Chat Exporter 的 macOS 运行包。发行内容包括 `QCE Launcher.app`、`qce` 命令行入口、运行时和导出插件。已有导出文件可以跨设备保存，重读文字记录时不需要 Mac 客户端。

| 发布信息 | `v5.5.64-macos` |
| --- | --- |
| 架构 | Apple Silicon，arm64 |
| 完整发行附件 | `NapCat-QCE-macOS-arm64-v5.5.64-release.tar.gz` |
| 文件长度 | 48,652,894 字节 |
| SHA-256 | `34d4556c093b632a2056d471979b4c9ef9dbaea5b3c2aac2e2720298331d15a0` |

GitHub 自动生成的 Source code 压缩包和发行附件内容不同。上面的文件长度和摘要只对应表中这一版附件。校验结果不能证明系统兼容性或签名状态。遇到故障请先看[已知问题](https://github.com/YifanLiu-AI/mac-qq-exporter/issues)，反馈时提供系统、芯片、QQ 和工具版本，遮住账号、二维码和聊天内容。

## 选导出格式

| 下次想做什么 | 建议格式 | 要保留的内容 |
| --- | --- | --- |
| 像翻聊天窗口一样回看图文 | HTML | 网页和配套资源目录一起保存，保持它们的相对位置 |
| 按日期、发言人整理 | Excel | 保留原表，用副本筛选和排序 |
| 从一长串对话里找一句话 | TXT | 保留原始编码、时间、发言人和分段 |
| 用程序继续处理 | JSON | 保留完整消息数组、时间字段和资源引用 |

## 检查备份

先用一小段有文字、表情、换行和图片的对话确认效果。打开产物检查首尾时间，搜一个容易辨认的词，核对上下文。HTML 中如果图片变成空白，优先检查资源目录是否和网页一起移动。JSON 中的资源路径也可能指向单独的文件。

保留一份完整原件，再复制到备份位置重新打开。只保存你有权处理的记录，分享前确认收件人和文件内容。

## 重读以前的消息

附带的 [Reader.html](https://github.com/YifanLiu-AI/mac-qq-exporter/raw/refs/heads/main/Reader.html) 可以直接在桌面浏览器中打开。它读取已经导出的文件，所有筛选都在本地完成。

[![虚构的散步群聊。搜索北门，点开约定地点的消息查看前后的集合安排。](docs/demos/reader.png)](examples/outing.json)

1. 点 **试试示例「北门」**。两条消息都提到了北门。
2. 选择 2026 年 4 月 17 日。剩下的那条写着「明天早上 8:30」，前一句在问集合时间，后一句在说路线。
3. 点 **打开文件** 选择自己的 TXT 或 JSON。点开搜索结果就能向前、向后读。点 **清空** 只会清除当前页面的内容。

阅读器支持 [UTF-8 分段文本](examples/outing.txt) 和 [JSON 消息数组](examples/outing.json)。每份文件最多 **16 MiB、5 万条消息**。**TXT 另限 30 万行**。一条消息可以占多行，时间、正文和空行都算在内，末尾换行也会多算一行。文件超限时，可按月份拆分，每条消息完整保留在同一份文件里。

图片和附件显示为文字标记。需要原图时请保留带资源文件的导出结果。

## 项目与许可

[产品范围](docs/PRD.md) · [文件校验和离线测试](docs/REPRODUCE.md) · [反馈问题](https://github.com/YifanLiu-AI/mac-qq-exporter/issues)

Mac 发行版使用 NapCatQQ 和 qq-chat-exporter。上游组件和随附资源沿用各自的许可与署名。
