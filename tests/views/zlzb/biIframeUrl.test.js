import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = dirname(fileURLToPath(import.meta.url));
const iframeIndexPath = resolve(currentDir, "../../../src/views/iframe/index.vue");
const zlzbIndexPath = resolve(currentDir, "../../../src/views/zlzb/index.vue");

test("BI iframe derives frontend from authBI serverUrl and serializes query safely", () => {
  const source = readFileSync(iframeIndexPath, "utf8");

  assert.match(source, /const\s+serverUrl\s*=\s*getFullHostUrl\(res\.serverUrl\)/);
  assert.match(source, /const\s+originUrl\s*=\s*getBiFrontendUrl\(serverUrl\)/);
  assert.match(source, /new\s+URLSearchParams\(/);
  assert.match(source, /serverUrl/);
  assert.doesNotMatch(source, /iframeParams=\{"authToken"/);
  assert.doesNotMatch(source, /originUrl\s*=\s*"http:\/\/10\.0\.15\.33:32006"/);
});

test("quality indicator menu no longer passes hard-coded BI host", () => {
  const source = readFileSync(zlzbIndexPath, "utf8");

  assert.doesNotMatch(source, /activeProps\.host\s*=/);
  assert.doesNotMatch(source, /10\.0\.15\.33:32006/);
});
