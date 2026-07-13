import test from "node:test";
import assert from "node:assert/strict";

import {
  canAccessGeneratedReport,
  canGenerateReportAfterAudit,
  getReportPreviewDecision,
  hasCanGenerateReportFlag
} from "../../../src/views/ybjy/utils/reportGeneration.js";

test("hasCanGenerateReportFlag allows only numeric or string 1", () => {
  assert.equal(hasCanGenerateReportFlag({ canGenerateReport: 1 }), true);
  assert.equal(hasCanGenerateReportFlag({ canGenerateReport: "1" }), true);
  assert.equal(hasCanGenerateReportFlag({ canGenerateReport: 0 }), false);
  assert.equal(hasCanGenerateReportFlag({ canGenerateReport: "0" }), false);
  assert.equal(hasCanGenerateReportFlag({ canGenerateReport: null }), false);
  assert.equal(hasCanGenerateReportFlag({}), false);
});

test("canGenerateReportAfterAudit depends on canGenerateReport flag", () => {
  assert.equal(canGenerateReportAfterAudit({ status: 3, canGenerateReport: 1 }), true);
  assert.equal(canGenerateReportAfterAudit({ status: 4, canGenerateReport: 0 }), false);
});

test("canAccessGeneratedReport requires audited status and canGenerateReport flag", () => {
  assert.equal(canAccessGeneratedReport({ status: 4, canGenerateReport: 1 }), true);
  assert.equal(canAccessGeneratedReport({ status: "4", canGenerateReport: "1" }), true);
  assert.equal(canAccessGeneratedReport({ status: 3, canGenerateReport: 1 }), false);
  assert.equal(canAccessGeneratedReport({ status: 4, canGenerateReport: 0 }), false);
});

test("getReportPreviewDecision allows unaudited samples to preview without printing or generating", () => {
  assert.deepEqual(getReportPreviewDecision({
    status: 3,
    canGenerateReport: 1,
    reportUrl: ""
  }), {
    reportUrl: "",
    hasReportUrl: false,
    isAudited: false,
    canGenerate: true,
    canPrint: false,
    shouldGenerateReport: false,
    shouldUseTemplatePreview: true
  });
});

test("getReportPreviewDecision generates only when audited, allowed, and missing reportUrl", () => {
  assert.deepEqual(getReportPreviewDecision({
    status: 4,
    canGenerateReport: "1",
    reportUrl: "  "
  }), {
    reportUrl: "",
    hasReportUrl: false,
    isAudited: true,
    canGenerate: true,
    canPrint: true,
    shouldGenerateReport: true,
    shouldUseTemplatePreview: false
  });
});

test("getReportPreviewDecision previews existing reports but disables print without permission", () => {
  assert.deepEqual(getReportPreviewDecision({
    status: 4,
    canGenerateReport: 0,
    reportUrl: " http://example.test/report.pdf "
  }), {
    reportUrl: "http://example.test/report.pdf",
    hasReportUrl: true,
    isAudited: true,
    canGenerate: false,
    canPrint: false,
    shouldGenerateReport: false,
    shouldUseTemplatePreview: false
  });
});
