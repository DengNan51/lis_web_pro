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

test("resolvePrintPreviewReportUrl reuses reportUrl from searchByBarCode row", async () => {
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
  });

  assert.equal(calls.length, 0);
  assert.equal(result.reportUrl, "http://example.test/old.pdf");
  assert.equal(result.source, "existing");
});

test("resolvePrintPreviewReportUrl generates report when reportUrl is empty", async () => {
  const calls = [];
  const sampleData = {
    id: 1861,
    reportUrl: ""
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
  });

  assert.equal(calls.length, 1);
  assert.equal(result.reportUrl, "http://example.test/new.pdf");
  assert.equal(result.source, "generated");
});
