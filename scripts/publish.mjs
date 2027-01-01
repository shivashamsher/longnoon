// Builds the site and publishes it with GitHub Pages, which serves the finished files from the gh-pages branch.
// Usage: npm run publish-site, or "node scripts/publish.mjs --dry" to build without publishing.
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, ".."), out = join(root, "out"), index = join(root, ".git", "pages-index");
const site = { NEXT_PUBLIC_BASE: "/longnoon", NEXT_PUBLIC_SITE: "https://shivashamsher.github.io" };
const git = (...args) => execFileSync("git", ["--git-dir", join(root, ".git"), "--work-tree", out, "-c", "core.autocrlf=false", ...args], { cwd: out, encoding: "utf8", env: { ...process.env, GIT_INDEX_FILE: index }, stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1 << 26 }).trim();

execFileSync(process.execPath, [join(root, "node_modules/next/dist/bin/next"), "build"], { cwd: root, stdio: "inherit", env: { ...process.env, ...site } });
writeFileSync(join(out, ".nojekyll"), ""); // without this, GitHub leaves out the _next folder

if (!process.argv.includes("--dry")) {
  rmSync(index, { force: true });
  git("add", "--all", "--force", ".");
  const live = git("ls-remote", "origin", "refs/heads/gh-pages").split(/\s/)[0];
  if (live) git("fetch", "--quiet", "origin", "gh-pages");
  const commit = git("commit-tree", git("write-tree"), ...(live ? ["-p", live] : []), "-m", `Publish ${git("rev-parse", "--short", "HEAD")}`);
  git("push", "origin", `${commit}:refs/heads/gh-pages`);
  rmSync(index, { force: true });
  console.log(`Published. ${site.NEXT_PUBLIC_SITE}${site.NEXT_PUBLIC_BASE}/ updates in a minute or two.`);
}
