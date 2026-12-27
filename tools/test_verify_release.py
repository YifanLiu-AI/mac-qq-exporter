import io
import unittest

from verify_release import verify

ABC = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"


class ArchiveCheck(unittest.TestCase):
    def test_known_digest(self):
        self.assertTrue(verify(io.BytesIO(b"abc"), 3, ABC))

    def test_different_content_same_size(self):
        self.assertFalse(verify(io.BytesIO(b"abd"), 3, ABC))

    def test_truncated_or_extended(self):
        for data in (b"ab", b"abcd"):
            self.assertFalse(verify(io.BytesIO(data), 3, ABC))
