# 复现文件核对和导出结果检查

在项目根目录使用 Python 3.12 和 Node.js 24。离线测试只读取仓库内的示例和内存构造的短字节串，无需账号、QQ、真实聊天文件或第三方包。

```sh
python3 -B tools/check.py
```

[检查脚本](../tools/check.py)核对单文件阅读器、运行[文件完整性测试](../tools/test_verify_release.py)和[解析测试](../reader/archive.test.cjs)。终端应显示 Python 的 `OK` 和 Node 的 `fail 0`。

## 对照版本

[版本表](../README.md#mac-发行版)给出 macOS 发行附件的长度和 SHA-256。已有该版本的附件时，可用 [verify_release.py](../tools/verify_release.py) 对照。校验器先读取长度，符合后按块检查内容，不解压、不执行压缩包。

```sh
python3 tools/verify_release.py "/path/to/archive.tar.gz"
```

| 退出码 | 结果 |
| --- | --- |
| 0 | 文件长度和摘要与这一版记录相符 |
| 1 | 长度或摘要不同，也可能选择了别的版本 |
| 2 | 路径无效或文件不可读 |

## 用虚构记录检查备份

1. 打开 [Reader.html](../Reader.html)，载入[散步小组 JSON](../examples/outing.json)。一共 9 条，搜索「北门」得到两条，再限定 2026 年 4 月 17 日，只剩当晚 20:09 的约定。
2. 点开结果。前一句是「明天在哪里集合呀？」，后一句提到了天桥。重置筛选，九条记录全部恢复。
3. 打开[同一话题的 TXT 片段](../examples/outing.txt)。一共 3 条，最后一条分两行。切换文件不应把上一次的内容拼进来。

[解析器](../reader/archive.cjs)和[界面](../reader/reader.js)共用相同的顺序和日期规则。修改阅读器后用 `python3 tools/build_reader.py` 重新生成单文件，再跑完整检查。
