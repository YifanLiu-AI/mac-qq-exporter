"""Produce the self-contained offline reader and check reproducible output."""

import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def render():
    src = ROOT / "reader"
    page = (src / "index.html").read_text(encoding="utf-8")
    for marker, name in (
        ("/* READER_STYLES */", "reader.css"),
        ("/* READER_PARSER */", "archive.cjs"),
        ("/* READER_UI */", "reader.js"),
    ):
        script = (src / name).read_text(encoding="utf-8")
        if page.count(marker) != 1 or "</script" in script.lower() or "</style" in script.lower():
            raise ValueError(f"Invalid input for {name}")
        page = page.replace(marker, script)
    example = json.loads((ROOT / "examples/outing.json").read_text(encoding="utf-8"))
    sample = json.dumps(example, ensure_ascii=False, indent=2).replace("<", "\\u003c")
    if page.count("EXAMPLE_JSON") != 1:
        raise ValueError("Missing example slot")
    return page.replace("EXAMPLE_JSON", sample).encode("utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="fail if Reader.html is stale")
    args = parser.parse_args()
    target = ROOT / "Reader.html"
    content = render()
    if args.check:
        if not target.exists() or target.read_bytes() != content:
            raise SystemExit("Reader.html is stale. Run python3 tools/build_reader.py")
    else:
        target.write_bytes(content)
    print(f"Reader.html · {len(content):,} bytes")
