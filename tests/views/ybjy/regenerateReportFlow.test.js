import test from "node:test";
import assert from "node:assert/strict";

import {
  createRegenerationSampleSearchParams,
  regenerateReports
} from "../../../src/views/ybjy/utils/regenerateReportFlow.js";

const successResponse = (data = null) => ({
  code: 0,
  message: "",
  data,
  timestamp: 0
});

test("createRegenerationSampleSearchParams includes the required sampleStatus", () => {
  const params = createRegenerationSampleSearchParams(
    { barCode: "HS2607140001" },
    {
      status: [1, 2, 3, 4],
      timeType: 1,
      startTime: "2026-07-14",
      endTime: "2026-07-14",
      sort: 1
    },
    1
  );

  assert.deepEqual(params, {
    keyword: "HS2607140001",
    queryType: 3,
    fuzzy: 0,
    sampleStatus: [1, 2, 3, 4],
    timeType: 1,
    startTime: "2026-07-14",
    endTime: "2026-07-14",
    groupId: 1,
    sort: 1
  });
});

test("createRegenerationSampleSearchParams falls back to an exact sample number search without a barcode", () => {
  const params = createRegenerationSampleSearchParams(
    { barCode: null, sampleNo: "2" },
    {
      status: [1, 2, 3, 4],
      timeType: 1,
      startTime: "2026-07-15",
      endTime: "2026-07-15",
      sort: 1
    },
    1
  );

  assert.deepEqual(params, {
    keyword: "2",
    queryType: 1,
    fuzzy: 0,
    sampleStatus: [1, 2, 3, 4],
    timeType: 1,
    startTime: "2026-07-15",
    endTime: "2026-07-15",
    groupId: 1,
    sort: 1
  });
});

test("regenerateReports only calls the backend regeneration endpoint", async () => {
  const requests = [];
  const result = await regenerateReports(
    [
      { id: 101, barCode: "BC101" },
      { id: 102, barCode: "BC102" }
    ],
    {
      regenerateReport: async (ids) => {
        requests.push(ids);
        return successResponse();
      }
    }
  );

  assert.deepEqual(requests, [[101], [102]]);
  assert.deepEqual(result, [
    { id: 101, barCode: "BC101" },
    { id: 102, barCode: "BC102" }
  ]);
});

test("regenerateReports stops when the backend regeneration endpoint fails", async () => {
  const requests = [];

  await assert.rejects(
    () => regenerateReports(
      [
        { id: 101, barCode: "BC101" },
        { id: 102, barCode: "BC102" }
      ],
      {
        regenerateReport: async (ids) => {
          requests.push(ids);
          return {
            code: 500,
            message: "regenerate rejected",
            data: null,
            timestamp: 0
          };
        }
      }
    ),
    (error) => {
      assert.equal(error.stage, "regenerate");
      assert.match(error.message, /regenerate rejected/);
      assert.deepEqual(error.completed, []);
      return true;
    }
  );

  assert.deepEqual(requests, [[101]]);
});

test("regenerateReports rejects a sample without a valid report id before calling the backend", async () => {
  let requestCount = 0;

  await assert.rejects(
    () => regenerateReports(
      [{ id: "not-an-integer", barCode: "BC101" }],
      {
        regenerateReport: async () => {
          requestCount += 1;
          return successResponse();
        }
      }
    ),
    (error) => {
      assert.equal(error.stage, "preflight");
      assert.match(error.message, /报告ID/);
      return true;
    }
  );

  assert.equal(requestCount, 0);
});
