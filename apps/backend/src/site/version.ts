import fs from "node:fs";
import path from "node:path";

/** Changes with every build, so browsers can keep the page scripts and styles for good and still get new ones after a deploy. */
export const VERSION = (() => {
  try {
    return fs.readFileSync(path.join(process.cwd(), ".next", "BUILD_ID"), "utf8").trim();
  } catch {
    return "dev";
  }
})();
