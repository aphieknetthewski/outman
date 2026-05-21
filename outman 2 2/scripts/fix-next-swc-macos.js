/**
 * Next.js loads @next/swc-* native addons. On macOS, quarantine flags or
 * broken signatures can cause: "library load disallowed by system policy".
 * Run automatically from postinstall; you can also run: npm run fix:swc
 */
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

if (process.platform !== "darwin") {
  process.exit(0);
}

const root = path.join(__dirname, "..");
const nextModules = path.join(root, "node_modules", "@next");

function walk(dir, out) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, name.name);
    if (name.isDirectory()) walk(p, out);
    else if (name.isFile() && p.endsWith(".node")) out.push(p);
  }
}

const nodes = [];
walk(nextModules, nodes);

if (nodes.length === 0) {
  process.exit(0);
}

for (const bin of nodes) {
  try {
    execSync(`xattr -cr "${bin}"`, { stdio: "ignore" });
  } catch (_) {
    /* ignore */
  }
  try {
    execSync(`codesign --force --sign - "${bin}"`, { stdio: "ignore" });
  } catch (_) {
    /* ignore — user may not have codesign in restricted env */
  }
}
