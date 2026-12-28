import io
import unittest

from pathlib import Path
from xml.etree import ElementTree

from verify_release import DIGEST, SIZE, VERSION, check_archive, main, verify

ABC = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"


class ArchiveCheck(unittest.TestCase):
    def test_badge_and_download_instructions_match_the_verifier(self):
        root = Path(__file__).resolve().parents[1]
        guide = (root / "README.md").read_text(encoding="utf-8")
        badge = ElementTree.parse(root / "docs/badges/version.svg").getroot()
        version = badge.findtext("{http://www.w3.org/2000/svg}title").split()[-1]
        self.assertIn(f"/releases/tag/{version}-macos", guide)
        self.assertIn(f"arm64-{version}-release.tar.gz", guide)
        self.assertIn(
            f"[`Mac 版 {version}`](https://github.com/YifanLiu-AI/mac-qq-exporter/releases/tag/{version}-macos)",
            guide,
        )
        self.assertNotIn("docs/badges/version.svg", guide)
        self.assertIn(f"{SIZE:,}", guide)
        self.assertIn(DIGEST, guide)

    def test_explain_wrong_archive(self):
        from contextlib import redirect_stdout

        output = io.StringIO()
        with redirect_stdout(output):
            self.assertEqual(main([__file__]), 1)
        self.assertIn("48,652,894", output.getvalue())
        self.assertIn("v5.5.64-macos", output.getvalue())

    def test_expected_size_still_requires_a_digest_match(self):
        from contextlib import redirect_stdout
        from unittest.mock import patch
        from pathlib import Path

        output = io.StringIO()
        with (
            patch("verify_release.SIZE", Path(__file__).stat().st_size),
            patch("verify_release.verify", return_value=False) as check,
            redirect_stdout(output),
        ):
            self.assertEqual(main([__file__]), 1)
        check.assert_called_once()
        self.assertIn("内容", output.getvalue())

    def test_known_digest(self):
        self.assertTrue(verify(io.BytesIO(b"abc"), 3, ABC))

    def test_different_content_same_size(self):
        self.assertFalse(verify(io.BytesIO(b"abd"), 3, ABC))

    def test_truncated_or_extended(self):
        for data in (b"ab", b"abcd"):
            self.assertFalse(verify(io.BytesIO(data), 3, ABC))

    def test_crosses_read_boundary(self):
        import hashlib

        data = b"x" * (1024 * 1024 + 1)
        self.assertTrue(
            verify(io.BytesIO(data), len(data), hashlib.sha256(data).hexdigest())
        )

    def test_size_mismatch_does_not_read_file_contents(self):
        from unittest.mock import patch

        with patch.object(Path, "open", side_effect=AssertionError("unexpected read")):
            ok, details = check_archive(Path(__file__))
        self.assertFalse(ok)
        self.assertIn(VERSION, details)

    def test_matching_file_is_read_only(self):
        from hashlib import sha256
        from unittest.mock import patch

        path = Path(__file__)
        content = path.read_bytes()
        with (
            patch("verify_release.SIZE", len(content)),
            patch("verify_release.DIGEST", sha256(content).hexdigest()),
        ):
            self.assertEqual(check_archive(path), (True, "MATCH " + VERSION))
        self.assertEqual(path.read_bytes(), content)

    def test_command_line_rejects_unrelated_file(self):
        from pathlib import Path
        import subprocess
        import sys

        tool = Path(__file__).with_name("verify_release.py")
        for path, code in ((tool, 1), (tool.parent, 2)):
            with self.subTest(path=path):
                result = subprocess.run(
                    [sys.executable, str(tool), str(path)],
                    capture_output=True,
                    text=True,
                )
                self.assertEqual(result.returncode, code, result.stderr)
                if code == 1:
                    self.assertIn("MISMATCH", result.stdout)
