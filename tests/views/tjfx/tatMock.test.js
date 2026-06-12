import test from "node:test";
import assert from "node:assert/strict";

import { queryTatDetail, queryTatSummary, tatDetailMockRows, tatSummaryMockRows } from "../../../src/views/tjfx/components/tattj/mock.js";

test("queryTatSummary filters rows by statistic type and urgent flag", () => {
  const result = queryTatSummary({
    statisticType: "dept",
    urgentOnly: "yes"
  });

  assert.equal(result.code, 200);
  assert.ok(result.data.records.length > 0);
  assert.ok(result.data.records.every((row) => row.statisticCode === "dept" && row.urgentFlag === true));
});

test("queryTatSummary filters rows by date, sample type, and department", () => {
  const target = tatSummaryMockRows.find((row) => row.sampleTypeName && row.deptName);

  const result = queryTatSummary({
    date: [target.statTime.slice(0, 10), target.statTime.slice(0, 10)],
    sampleTypeName: target.sampleTypeName,
    deptName: target.deptName
  });

  assert.equal(result.code, 200);
  assert.ok(result.data.records.length > 0);
  assert.ok(
    result.data.records.every(
      (row) =>
        row.sampleTypeName === target.sampleTypeName &&
        row.deptName === target.deptName &&
        row.statTime.slice(0, 10) === target.statTime.slice(0, 10)
    )
  );
});

test("queryTatDetail filters by keyword, project, time range, and urgent flag", () => {
  const target = tatDetailMockRows.find((row) => row.urgentFlag && row.projectName === "血常规");

  const result = queryTatDetail({
    keyword: target.barCode,
    projectName: "血常规",
    rangeDate: [target.startTime.slice(0, 10), target.endTime.slice(0, 10)],
    urgentOnly: "yes",
    pageNum: 1,
    pageSize: 20
  });

  assert.equal(result.code, 200);
  assert.equal(result.data.records.length, 1);
  assert.equal(result.data.records[0].barCode, target.barCode);
  assert.equal(result.data.records[0].timeoutText, result.data.records[0].timeoutFlag ? "是" : "否");
});

test("queryTatDetail filters by test group and sample type from the Figma filter bar", () => {
  const target = tatDetailMockRows.find((row) => row.testGroupName && row.sampleType);

  const result = queryTatDetail({
    testGroupName: target.testGroupName,
    sampleType: target.sampleType,
    pageNum: 1,
    pageSize: 20
  });

  assert.equal(result.code, 200);
  assert.ok(result.data.records.length > 0);
  assert.ok(result.data.records.every((row) => row.testGroupName === target.testGroupName && row.sampleType === target.sampleType));
});

test("queryTatDetail returns paged records and stable total", () => {
  const firstPage = queryTatDetail({ pageNum: 1, pageSize: 3 });
  const secondPage = queryTatDetail({ pageNum: 2, pageSize: 3 });

  assert.equal(firstPage.data.total, tatDetailMockRows.length);
  assert.equal(firstPage.data.records.length, 3);
  assert.equal(secondPage.data.records.length, 3);
  assert.notDeepEqual(
    firstPage.data.records.map((row) => row.id),
    secondPage.data.records.map((row) => row.id)
  );
});

test("summary mock rows include the Figma table buckets", () => {
  const sample = tatSummaryMockRows[0];

  assert.deepEqual(Object.keys(sample).filter((key) => ["within30", "range31To90", "range91To180", "totalCount", "avgTime", "maxTime", "minTime"].includes(key)), [
    "within30",
    "range31To90",
    "range91To180",
    "totalCount",
    "avgTime",
    "maxTime",
    "minTime"
  ]);
});
