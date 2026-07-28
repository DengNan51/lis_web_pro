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

test("regenerateReports clears each report before querying, generating, and pushing it", async () => {
  const events = [];
  const selectedSamples = [
    { id: 101, barCode: "BC101" },
    { id: 102, barCode: "BC102" }
  ];

  const result = await regenerateReports(selectedSamples, {
    fetchLatestSample: async (sample) => {
      events.push(`query:${sample.id}`);
      return {
        ...sample,
        status: "4",
        canGenerateReport: 1,
        reportUrl: `https://example.test/old-${sample.id}.pdf`
      };
    },
    clearReport: async (ids) => {
      events.push(`clear:${ids.join(",")}`);
      return successResponse();
    },
    generateReport: async (sample) => {
      events.push(`generate:${sample.id}:${sample.reportUrl}`);
      return {
        reportUrl: `https://example.test/new-${sample.id}.pdf`,
        source: "generated"
      };
    },
    pushReportToHis: async (ids) => {
      events.push(`his:${ids.join(",")}`);
      return successResponse();
    }
  });

  assert.deepEqual(events, [
    "clear:101",
    "query:101",
    "generate:101:",
    "his:101",
    "clear:102",
    "query:102",
    "generate:102:",
    "his:102"
  ]);
  assert.deepEqual(result, [
    {
      id: 101,
      barCode: "BC101",
      reportUrl: "https://example.test/new-101.pdf"
    },
    {
      id: 102,
      barCode: "BC102",
      reportUrl: "https://example.test/new-102.pdf"
    }
  ]);
});

test("regenerateReports supports a selected sample without a barcode", async () => {
  const events = [];
  const selectedSample = { id: 101, sampleNo: "2", barCode: null };

  const result = await regenerateReports([selectedSample], {
    fetchLatestSample: async (sample) => {
      events.push(`query:${sample.id}`);
      return {
        ...sample,
        status: 4,
        canGenerateReport: 1
      };
    },
    clearReport: async (ids) => {
      events.push(`clear:${ids.join(",")}`);
      return successResponse();
    },
    generateReport: async (sample) => {
      events.push(`generate:${sample.id}`);
      return { reportUrl: "https://example.test/new-101.pdf" };
    },
    pushReportToHis: async (ids) => {
      events.push(`his:${ids.join(",")}`);
      return successResponse();
    }
  });

  assert.deepEqual(events, ["clear:101", "query:101", "generate:101", "his:101"]);
  assert.deepEqual(result, [
    {
      id: 101,
      barCode: null,
      reportUrl: "https://example.test/new-101.pdf"
    }
  ]);
});

test("regenerateReports rejects a latest row whose id differs from the selected report", async () => {
  let clearCount = 0;

  await assert.rejects(
    () => regenerateReports(
      [{ id: 101, barCode: "BC101" }],
      {
        fetchLatestSample: async () => ({
          id: 999,
          barCode: "BC101",
          status: 4,
          canGenerateReport: 1
        }),
        clearReport: async () => {
          clearCount += 1;
          return successResponse();
        }
      }
    ),
    (error) => {
      assert.equal(error.stage, "query");
      assert.match(error.message, /匹配/);
      return true;
    }
  );

  assert.equal(clearCount, 1);
});

test("regenerateReports rejects a latest sample that is not audited", async () => {
  let clearCount = 0;

  await assert.rejects(
    () => regenerateReports(
      [{ id: 101, barCode: "BC101" }],
      {
        fetchLatestSample: async (sample) => ({
          ...sample,
          status: 3,
          canGenerateReport: 1
        }),
        clearReport: async () => {
          clearCount += 1;
          return successResponse();
        }
      }
    ),
    (error) => {
      assert.equal(error.stage, "preflight");
      assert.match(error.message, /原报告已清除/);
      assert.match(error.message, /未审核/);
      return true;
    }
  );

  assert.equal(clearCount, 1);
});

test("regenerateReports rejects a latest sample that cannot generate a report", async () => {
  let clearCount = 0;

  await assert.rejects(
    () => regenerateReports(
      [{ id: 101, barCode: "BC101" }],
      {
        fetchLatestSample: async (sample) => ({
          ...sample,
          status: "4",
          canGenerateReport: "0"
        }),
        clearReport: async () => {
          clearCount += 1;
          return successResponse();
        }
      }
    ),
    (error) => {
      assert.equal(error.stage, "preflight");
      assert.match(error.message, /原报告已清除/);
      assert.match(error.message, /不允许生成报告/);
      return true;
    }
  );

  assert.equal(clearCount, 1);
});

test("regenerateReports requires an integer report id", async () => {
  let clearCount = 0;

  await assert.rejects(
    () => regenerateReports(
      [{ id: "not-an-integer", barCode: "BC101" }],
      {
        fetchLatestSample: async (sample) => ({
          ...sample,
          status: 4,
          canGenerateReport: 1
        }),
        clearReport: async () => {
          clearCount += 1;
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

  assert.equal(clearCount, 0);
});

test("regenerateReports reports query failures after the original report is cleared", async () => {
  const queryError = new Error("network unavailable");
  let clearCount = 0;

  await assert.rejects(
    () => regenerateReports(
      [{ id: 101, barCode: "BC101" }],
      {
        fetchLatestSample: async () => {
          throw queryError;
        },
        clearReport: async () => {
          clearCount += 1;
          return successResponse();
        }
      }
    ),
    (error) => {
      assert.equal(error.stage, "query");
      assert.equal(error.cause, queryError);
      assert.match(error.message, /原报告已清除/);
      assert.match(error.message, /查询最新状态失败/);
      return true;
    }
  );

  assert.equal(clearCount, 1);
});

test("regenerateReports stops before generation when clearing the report fails", async () => {
  const events = [];

  await assert.rejects(
    () => regenerateReports(
      [
        { id: 101, barCode: "BC101" },
        { id: 102, barCode: "BC102" }
      ],
      {
        fetchLatestSample: async (sample) => ({
          ...sample,
          status: 4,
          canGenerateReport: 1
        }),
        clearReport: async (ids) => {
          events.push(`clear:${ids.join(",")}`);
          return {
            code: 500,
            message: "clear rejected",
            data: null,
            timestamp: 0
          };
        },
        generateReport: async (sample) => {
          events.push(`generate:${sample.id}`);
          return { reportUrl: "https://example.test/new.pdf" };
        },
        pushReportToHis: async (ids) => {
          events.push(`his:${ids.join(",")}`);
          return successResponse();
        }
      }
    ),
    (error) => {
      assert.equal(error.stage, "clear");
      assert.match(error.message, /清除原报告失败/);
      assert.match(error.message, /clear rejected/);
      return true;
    }
  );

  assert.deepEqual(events, ["clear:101"]);
});

test("regenerateReports stops before HIS push when generation returns no new report URL", async () => {
  const events = [];

  await assert.rejects(
    () => regenerateReports(
      [
        { id: 101, barCode: "BC101" },
        { id: 102, barCode: "BC102" }
      ],
      {
        fetchLatestSample: async (sample) => ({
          ...sample,
          status: 4,
          canGenerateReport: 1,
          reportUrl: `https://example.test/old-${sample.id}.pdf`
        }),
        clearReport: async (ids) => {
          events.push(`clear:${ids.join(",")}`);
          return successResponse();
        },
        generateReport: async (sample) => {
          events.push(`generate:${sample.id}:${sample.reportUrl}`);
          return { reportUrl: "" };
        },
        pushReportToHis: async (ids) => {
          events.push(`his:${ids.join(",")}`);
          return successResponse();
        }
      }
    ),
    (error) => {
      assert.equal(error.stage, "generate");
      assert.match(error.message, /原报告已清除/);
      assert.deepEqual(error.completed, []);
      return true;
    }
  );

  assert.deepEqual(events, ["clear:101", "generate:101:"]);
});

test("regenerateReports stops later samples when HIS push fails after generation", async () => {
  const events = [];

  await assert.rejects(
    () => regenerateReports(
      [
        { id: 101, barCode: "BC101" },
        { id: 102, barCode: "BC102" }
      ],
      {
        fetchLatestSample: async (sample) => ({
          ...sample,
          status: 4,
          canGenerateReport: 1
        }),
        clearReport: async (ids) => {
          events.push(`clear:${ids.join(",")}`);
          return successResponse();
        },
        generateReport: async (sample) => {
          events.push(`generate:${sample.id}`);
          return { reportUrl: `https://example.test/new-${sample.id}.pdf` };
        },
        pushReportToHis: async (ids) => {
          events.push(`his:${ids.join(",")}`);
          return {
            code: 500,
            message: "HIS unavailable",
            data: null,
            timestamp: 0
          };
        }
      }
    ),
    (error) => {
      assert.equal(error.stage, "his");
      assert.match(error.message, /新报告已生成/);
      assert.match(error.message, /HIS unavailable/);
      return true;
    }
  );

  assert.deepEqual(events, ["clear:101", "generate:101", "his:101"]);
});
