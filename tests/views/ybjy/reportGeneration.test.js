import test from "node:test";
import assert from "node:assert/strict";

import {
  canAccessGeneratedReport,
  canGenerateReportAfterAudit,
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
