import io
import unittest

from verify_release import main, verify

ABC = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"


class ArchiveCheck(unittest.TestCase):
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
