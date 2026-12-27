"""Run the complete, offline test suite from any working directory."""

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if __name__ == "__main__":
    for command in [
        [sys.executable, "-B", "tools/build_reader.py", "--check"],
        [sys.executable, "-B", "-m", "unittest", "discover", "-s", "tools", "-v"],
        ["node", "--test", "reader/archive.test.cjs"],
    ]:
        subprocess.run(command, cwd=ROOT, check=True)
