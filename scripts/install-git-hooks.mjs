// Point git at the repo's hooks. Runs from the `prepare` script after every
// install. Skips quietly where there is no git checkout (e.g. CI tarballs).
import { execFileSync } from "node:child_process";

try {
  execFileSync("git", ["rev-parse", "--git-dir"], { stdio: "ignore" });
  execFileSync("git", ["config", "core.hooksPath", ".githooks"], {
    stdio: "ignore",
  });
} catch {
  // Not a git checkout, or git is unavailable: nothing to do.
}
