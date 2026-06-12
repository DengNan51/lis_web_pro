import test from "node:test";
import assert from "node:assert/strict";

import { pushReportToHisAfterAudit } from "../../../src/views/ybjy/utils/auditReportPush.js";

test("pushReportToHisAfterAudit pushes directly when reportUrl already exists", async () => {
  const calls = [];

  const result = await pushReportToHisAfterAudit(
    { id: 1861, canGenerateReport: 1, reportUrl: "http://example.test/report.pdf" },
    {
      openTemplatePrint: async () => {
        throw new Error("should not upload existing report");
      },
      reportPassInHIS: async (ids) => {
        calls.push(ids);
        return { code: 200 };
      }
    }
  );

  assert.deepEqual(calls, [["1861"]]);
  assert.deepEqual(result, {
    skipped: false,
    uploaded: false,
    pushed: true,
    id: "1861",
    reportUrl: "http://example.test/report.pdf"
  });
});

test("pushReportToHisAfterAudit uploads without implicit HIS push before explicit HIS push", async () => {
  const uploadCalls = [];
  const hisCalls = [];

  const result = await pushReportToHisAfterAudit(
    { id: 1861, canGenerateReport: "1", printTemplate: "tpl-1" },
    {
      openTemplatePrint: async (options) => {
        uploadCalls.push(options);
        return {
          code: 200,
          data: [{ id: 1861, reportUrl: "http://example.test/generated.pdf" }]
        };
      },
      reportPassInHIS: async (ids) => {
        hisCalls.push(ids);
        return { code: 200 };
      }
    }
  );

  assert.equal(uploadCalls.length, 1);
  assert.equal(uploadCalls[0].silent, true);
  assert.equal(uploadCalls[0].silentAction, "upload");
  assert.equal(uploadCalls[0].uploadPushHis, false);
  assert.deepEqual(hisCalls, [["1861"]]);
  assert.equal(result.uploaded, true);
  assert.equal(result.pushed, true);
  assert.equal(result.reportUrl, "http://example.test/generated.pdf");
});

test("pushReportToHisAfterAudit fails before HIS push when report upload returns nothing", async () => {
  let hisCallCount = 0;

  await assert.rejects(
    () =>
      pushReportToHisAfterAudit(
        { id: 1861, canGenerateReport: 1 },
        {
          openTemplatePrint: async () => null,
          reportPassInHIS: async () => {
            hisCallCount += 1;
            return { code: 200 };
          }
        }
      ),
    /报告生成或上传失败/
  );

  assert.equal(hisCallCount, 0);
});

test("pushReportToHisAfterAudit skips samples that cannot generate reports", async () => {
  const result = await pushReportToHisAfterAudit(
    { id: 1861, canGenerateReport: 0 },
    {
      openTemplatePrint: async () => {
        throw new Error("should not upload disallowed report");
      },
      reportPassInHIS: async () => {
        throw new Error("should not push disallowed report");
      }
    }
  );

  assert.deepEqual(result, {
    skipped: true,
    reason: "canGenerateReportDisabled",
    id: "1861"
  });
});
