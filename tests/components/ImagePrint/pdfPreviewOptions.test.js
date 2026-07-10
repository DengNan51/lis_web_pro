import test from "node:test";
import assert from "node:assert/strict";

import {
  buildPdfPreviewIframeSrc,
  normalizePdfPreviewOptions
} from "../../../src/components/ImagePrint/pdfPreviewOptions.js";

test("normalizePdfPreviewOptions keeps print enabled by default", () => {
  assert.deepEqual(normalizePdfPreviewOptions("报告单预览"), {
    title: "报告单预览",
    showPrintBtn: true
  });
});

test("normalizePdfPreviewOptions accepts explicit no-print previews", () => {
  assert.deepEqual(normalizePdfPreviewOptions({
    title: "报告预览",
    showPrintBtn: false
  }), {
    title: "报告预览",
    showPrintBtn: false
  });
});

test("buildPdfPreviewIframeSrc hides browser PDF toolbar when printing is disabled", () => {
  assert.equal(
    buildPdfPreviewIframeSrc("http://example.test/report.pdf", { showPrintBtn: false }),
    "http://example.test/report.pdf#toolbar=0&navpanes=0"
  );
});

test("buildPdfPreviewIframeSrc preserves existing hash params when hiding toolbar", () => {
  assert.equal(
    buildPdfPreviewIframeSrc("http://example.test/report.pdf#page=2", { showPrintBtn: false }),
    "http://example.test/report.pdf#page=2&toolbar=0&navpanes=0"
  );
});

test("buildPdfPreviewIframeSrc leaves print-enabled URLs unchanged", () => {
  assert.equal(
    buildPdfPreviewIframeSrc("http://example.test/report.pdf#page=2", { showPrintBtn: true }),
    "http://example.test/report.pdf#page=2"
  );
});
