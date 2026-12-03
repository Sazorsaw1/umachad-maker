import { resolve } from "node:path";
import { validateDataDir } from "../src/lib/validate";

const issues = validateDataDir(resolve(process.cwd(), "data/global"));
if (issues.length) {
  for (const issue of issues) console.error(`${issue.file}: ${issue.message}`);
  process.exit(1);
}
console.log("data/global validated");
