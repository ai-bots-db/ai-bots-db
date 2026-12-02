import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

import ai_bots_db as db  # noqa: E402


def first_ipv4(bot_id):
    return next(p for p in db.ip_ranges[bot_id]["prefixes"] if ":" not in p).split("/")[0]


class TestAIBotsDB(unittest.TestCase):
    def test_loaded(self):
        self.assertGreaterEqual(len(db.bots), 40)

    def test_examples_match_own_bot(self):
        for bot in db.bots:
            for ua in (bot.get("userAgent") or {}).get("examples", []):
                self.assertEqual(db.match_user_agent(ua)["id"], bot["id"])

    def test_patterns_not_shadowed(self):
        for bot in db.bots:
            if bot.get("userAgent"):
                ua = f"Mozilla/5.0 (compatible; {bot['userAgent']['pattern']}/1.0)"
                self.assertEqual(db.match_user_agent(ua)["id"], bot["id"])

    def test_browser_is_not_bot(self):
        self.assertFalse(db.is_ai_bot("Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"))
        self.assertFalse(db.is_ai_bot(None))

    def test_verify_ip(self):
        self.assertTrue(db.verify_ip(first_ipv4("gptbot"), "gptbot"))
        self.assertFalse(db.verify_ip("192.0.2.1", "gptbot"))
        self.assertIsNone(db.verify_ip("192.0.2.1", "bytespider"))
        self.assertTrue(db.verify_ip("::ffff:" + first_ipv4("gptbot"), "gptbot"))

    def test_check_spoofed(self):
        ua = db.get_bot("GPTBot")["userAgent"]["examples"][0]
        self.assertFalse(db.check(ua, first_ipv4("gptbot")).spoofed)
        self.assertTrue(db.check(ua, "198.51.100.7").spoofed)

    def test_find_bots_by_ip(self):
        ids = [b["id"] for b in db.find_bots_by_ip(first_ipv4("claudebot"))]
        self.assertIn("claudebot", ids)
        self.assertEqual(db.find_bots_by_ip("not-an-ip"), [])

    def test_filter(self):
        self.assertTrue(all(b["purpose"] == "training" for b in db.filter_bots(purpose="training")))


if __name__ == "__main__":
    unittest.main()
