import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = dirname(fileURLToPath(import.meta.url));
const tjfxIndexPath = resolve(currentDir, "../../../src/views/tjfx/index.vue");

test("tjfx menu keeps long leaf labels on one line", () => {
  const source = readFileSync(tjfxIndexPath, "utf8");

  assert.match(source, /class="tjfx-sidebar h-full"/);
  assert.match(source, /\.tjfx-sidebar\s*\{[\s\S]*width:\s*224px;[\s\S]*flex:\s*0 0 224px;/);
  assert.match(
    source,
    /\.tjfx-sidebar\s+:deep\(\.el-tree-node__label\),\s*\r?\n\.tjfx-sidebar\s+:deep\(\.node-label\)\s*\{[\s\S]*white-space:\s*nowrap;[\s\S]*word-break:\s*keep-all;/
  );
});
