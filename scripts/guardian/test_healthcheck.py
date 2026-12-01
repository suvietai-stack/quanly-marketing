import unittest
from unittest.mock import patch
import importlib.util
from pathlib import Path

path = Path(__file__).with_name("healthcheck.py")
spec = importlib.util.spec_from_file_location("healthcheck", path)
healthcheck = importlib.util.module_from_spec(spec)
spec.loader.exec_module(healthcheck)

class FakeResponse:
    def __init__(self, status):
        self.status = status
    def __enter__(self): return self
    def __exit__(self, *_): return None
    def read(self, _limit): return b""

class HealthcheckTests(unittest.TestCase):
    def setUp(self):
        healthcheck.RESULTS.clear()

    @patch.object(healthcheck.urllib.request, "urlopen", return_value=FakeResponse(401))
    def test_guardian_cron_requires_token(self, request):
        healthcheck.check("cron", "/api/public/guardian/cron", "POST", {401}, b"{}")
        self.assertTrue(healthcheck.RESULTS[0]["ok"])
        self.assertEqual(request.call_args.args[0].full_url,
                         "https://base.suviet.vn/api/public/guardian/cron")

    @patch.object(healthcheck.urllib.request, "urlopen", return_value=FakeResponse(404))
    def test_missing_production_route_reports_failure(self, _request):
        healthcheck.check("admin", "/settings?tab=guardian", "GET", {200})
        self.assertFalse(healthcheck.RESULTS[0]["ok"])
        self.assertIn("text/html", _request.call_args.args[0].get_header("Accept"))

if __name__ == "__main__":
    unittest.main()
