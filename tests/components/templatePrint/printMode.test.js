import test from "node:test";
import assert from "node:assert/strict";

import {
  PRINT_MODE,
  getTemplatePrintOption,
  resolveNativePrintOrientation,
  resolveTemplatePrintMode,
  shouldUseBookletLayout
} from "../../../src/components/templatePrint/composables/printMode.js";

test("explicit native mode keeps a horizontal template out of booklet layout", () => {
  assert.equal(shouldUseBookletLayout(
    { paperDirection: "horizontal" },
    { mode: "native" }
  ), false);
});

test("legacy horizontal templates keep booklet layout without a configured mode", () => {
  assert.equal(shouldUseBookletLayout({ paperDirection: "horizontal" }), true);
});

test("native horizontal printing resolves landscape orientation", () => {
  assert.equal(
    resolveNativePrintOrientation({ paperDirection: "horizontal" }),
    "landscape"
  );
});

test("vertical printing resolves portrait orientation", () => {
  assert.equal(
    resolveNativePrintOrientation({ paperDirection: "vertical" }),
    "portrait"
  );
});

test("template print options are read from editorData.options.print", () => {
  const printOption = { mode: "native" };

  assert.equal(getTemplatePrintOption({ options: { print: printOption } }), printOption);
});

test("template print options are read from legacy editorData.option.print", () => {
  const printOption = { mode: "image" };

  assert.equal(getTemplatePrintOption({ option: { print: printOption } }), printOption);
});

test("printOption mode takes precedence over canvas print mode", () => {
  assert.equal(resolveTemplatePrintMode(
    {
      paperDirection: "horizontal",
      print: { mode: "image" }
    },
    { mode: "native" }
  ), PRINT_MODE.NATIVE);
});

test("canvas print mode is used when template print options do not configure one", () => {
  assert.equal(resolveTemplatePrintMode({
    paperDirection: "horizontal",
    print: { mode: "native" }
  }), PRINT_MODE.NATIVE);
});

test("explicit image mode is preserved for vertical templates", () => {
  assert.equal(resolveTemplatePrintMode(
    { paperDirection: "vertical" },
    { mode: "image" }
  ), PRINT_MODE.IMAGE);
});

test("invalid modes use the legacy direction fallback", () => {
  assert.equal(resolveTemplatePrintMode(
    { paperDirection: "horizontal" },
    { mode: "unsupported" }
  ), PRINT_MODE.IMAGE);
  assert.equal(resolveTemplatePrintMode(
    { paperDirection: "vertical" },
    { mode: "unsupported" }
  ), PRINT_MODE.NATIVE);
});
