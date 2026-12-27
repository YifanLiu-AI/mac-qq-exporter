"""Read and verify the pinned distribution. Never extract or launch files."""
import argparse
import hashlib
from pathlib import Path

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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    path = parser.parse_args().archive
    if not path.is_file():
        parser.error("expected a regular file")
    try:
        with path.open("rb") as stream:
            ok = verify(stream)
    except OSError as error:
        parser.error(str(error))
    print("MATCH v5.5.64-macos" if ok else "MISMATCH: check version, size and SHA-256")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
