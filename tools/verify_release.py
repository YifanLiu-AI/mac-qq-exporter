"""核对 QQ Chat Exporter v5.5.64-macos 的下载文件。"""

import argparse
import hashlib
from pathlib import Path

VERSION = "v5.5.64-macos"
SIZE = 48_652_894
DIGEST = "34d4556c093b632a2056d471979b4c9ef9dbaea5b3c2aac2e2720298331d15a0"


def verify(stream, size=SIZE, digest=DIGEST):
    actual = hashlib.sha256()
    total = 0
    for chunk in iter(lambda: stream.read(1024 * 1024), b""):
        total += len(chunk)
        if total > size:
            return False
        actual.update(chunk)
    return total == size and actual.hexdigest() == digest


def check_archive(path: Path):
    """Compare the on-disk file without unpacking or loading any component."""
    if not path.is_file():
        raise ValueError("找不到压缩包，请检查文件名和路径。")
    size = path.stat().st_size
    if size != SIZE:
        return False, (
            f"MISMATCH · 文件有 {size:,} 字节，预期 {SIZE:,} 字节。"
            f"请确认下载的是 {VERSION} 的完整发布附件。"
        )
    with path.open("rb") as stream:
        if verify(stream, SIZE, DIGEST):
            return True, f"MATCH {VERSION}"
    return False, "MISMATCH · 文件大小相同，但内容与发布记录不同。"


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, help="下载的 .tar.gz 文件路径")
    path = parser.parse_args(argv).archive.expanduser()
    try:
        ok, message = check_archive(path)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    print(message)
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
