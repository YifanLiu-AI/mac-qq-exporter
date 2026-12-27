# QQ Chat Exporter · macOS 分发记录

[![校验器测试](https://github.com/YifanLiu-AI/mac-qq-exporter/actions/workflows/verify.yml/badge.svg)](https://github.com/YifanLiu-AI/mac-qq-exporter/actions/workflows/verify.yml) [![Release](https://img.shields.io/github/v/release/YifanLiu-AI/mac-qq-exporter)](https://github.com/YifanLiu-AI/mac-qq-exporter/releases) [![macOS arm64](https://img.shields.io/badge/macOS-Apple%20Silicon-24292f)](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/v5.5.64-macos) [![实验性](https://img.shields.io/badge/status-experimental-b36b00)](https://github.com/YifanLiu-AI/mac-qq-exporter/issues)

这里保存面向 Apple Silicon 的 QQ 聊天记录导出工具分发快照。仓库包括预构建的本地模块、依赖和启动器。需要研究实现或核对授权时，请先看上游 [NapCatQQ](https://github.com/NapNeko/NapCatQQ) 和 [qq-chat-exporter](https://github.com/shuakami/qq-chat-exporter)。

## 核对手中的文件

以下记录对应 [v5.5.64-macos 的发布附件](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/v5.5.64-macos)。GitHub 自动生成的源码压缩包与发布附件内容不同。

| 字段 | 值 |
|---|---|
| 附件 | `NapCat-QCE-macOS-arm64-v5.5.64-release.tar.gz` |
| 大小 | 48,652,894 字节 |
| SHA-256 | `34d4556c093b632a2056d471979b4c9ef9dbaea5b3c2aac2e2720298331d15a0` |

在仓库根目录使用 Python 3.9+。校验器逐块读取文件，无需联网、安装依赖、登录 QQ、解压或启动应用。

```bash
python3 tools/verify_release.py "$HOME/Downloads/NapCat-QCE-macOS-arm64-v5.5.64-release.tar.gz"
```

| 退出码 | 含义 |
|---|---|
| 0 | 显示 `MATCH v5.5.64-macos`，长度和摘要均匹配。 |
| 1 | 文件不符，请先核对版本、来源及下载是否完整。 |
| 2 | 路径或参数有误，或者文件不可读。 |

也可以用 macOS 自带的 `shasum -a 256 文件路径` 独立核验。摘要相符只能说明文件与这份记录一致，无法证明签名、授权或运行安全。

## 复现校验逻辑

```bash
python3 -m unittest discover -s tools -v
```

测试覆盖公开校验向量、分块边界、内容变化、截断、多余字节和命令行退出码。CI 只检出校验工具，不运行客户端。完整应用的源码构建链和第三方二进制来源尚未在此仓内逐项复现。

## 兼容性与隐私

[问题 #1](https://github.com/YifanLiu-AI/mac-qq-exporter/issues/1) 记录了扫码后页面跳转异常。文件匹配不能排除客户端兼容问题。请保留系统安全提示，只处理有权访问和导出的数据。

反馈时请提供 macOS 版本、芯片、应用版本、附件版本、校验结果和脱敏错误信息。不要上传聊天原文、二维码、个人标识、登录信息或完整运行目录。第三方组件沿用各自的授权条款。
