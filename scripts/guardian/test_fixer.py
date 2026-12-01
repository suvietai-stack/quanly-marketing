import importlib.util
import pathlib
import unittest

PATH = pathlib.Path(__file__).with_name("fixer.py")
SPEC = importlib.util.spec_from_file_location("base_fixer", PATH)
fixer = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(fixer)

class GuardianFixerTests(unittest.TestCase):
    def test_safe_patch_is_accepted(self):
        path = "src/routes/tasks.tsx"
        patch = ("diff --git a/" + path + " b/" + path + "\n"
                 "--- a/" + path + "\n+++ b/" + path + "\n"
                 "@@ -1 +1 @@\n-old\n+new\n")
        self.assertTrue(fixer.valid_patch(patch, path))

    def test_patch_cannot_touch_another_file(self):
        patch = "--- a/src/lib/auth.ts\n+++ b/src/lib/auth.ts\n@@ -1 +1 @@\n-a\n+b\n"
        self.assertFalse(fixer.valid_patch(patch, "src/routes/tasks.tsx"))

    def test_patch_cannot_add_or_delete_file(self):
        patch = ("diff --git a/src/routes/tasks.tsx b/src/routes/tasks.tsx\n"
                 "new file mode 100644\n--- a/src/routes/tasks.tsx\n"
                 "+++ b/src/routes/tasks.tsx\n@@ -0,0 +1 @@\n+test\n")
        self.assertFalse(fixer.valid_patch(patch, "src/routes/tasks.tsx"))

    def test_sensitive_routes_blocked(self):
        for path in ("src/routes/settings.tsx", "src/routes/finance/payment.tsx",
                     "src/routes/biz/organization.tsx", "src/routes/api/private.tsx"):
            self.assertIsNone(fixer.route_file("/" + path.removeprefix("src/routes/").removesuffix(".tsx")))

    def test_invalid_route_blocked(self):
        for route in ("../../secrets", "//evil", "/hello?q=token", "/admin"):
            self.assertIsNone(fixer.route_file(route))

if __name__ == "__main__":
    unittest.main()
