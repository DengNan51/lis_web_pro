import test from "node:test";
import assert from "node:assert/strict";

import {
  createPrintPreviewUploadOptions,
  resolvePrintPreviewReportUrl
} from "../../../src/views/ybjy/utils/printPreviewReport.js";

test("createPrintPreviewUploadOptions keeps preview generation in upload mode without HIS push", () => {
  const sampleData = { id: 1861, reportUrl: "http://example.test/old.pdf" };

  assert.deepEqual(createPrintPreviewUploadOptions(sampleData), {
    rowData: sampleData,
    silent: true,
    silentAction: "upload",
    uploadPushHis: false,
    showLoading: true,
    loadingText: "正在生成报告预览...",
    idField: "id"
  });
});

test("resolvePrintPreviewReportUrl forces regeneration when requested even if reportUrl already exists", async () => {
  const calls = [];
  const sampleData = {
    id: 1861,
    reportUrl: "http://example.test/old.pdf"
  };

  const result = await resolvePrintPreviewReportUrl(sampleData, {
    openTemplatePrint: async (options) => {
      calls.push(options);
      return {
        code: 200,
        data: [{
          id: 1861,
          reportUrl: "http://example.test/new.pdf"
        }]
      };
    }
  }, {
    forceRegenerate: true
  });

  assert.equal(calls.length, 1);
  assert.equal(result.reportUrl, "http://example.test/new.pdf");
  assert.equal(result.reusedExistingReport, false);
});

test("resolvePrintPreviewReportUrl reuses existing report when forceRegenerate is disabled", async () => {
  const result = await resolvePrintPreviewReportUrl({
    id: 1861,
    reportUrl: "http://example.test/existing.pdf"
  }, {
    openTemplatePrint: async () => {
      throw new Error("should not regenerate existing report");
    }
  });

  assert.equal(result.reportUrl, "http://example.test/existing.pdf");
  assert.equal(result.reusedExistingReport, true);
});
