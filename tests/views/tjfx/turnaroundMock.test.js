import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

import {
  createCurrentMonthDateRange,
  queryTurnaroundOverview,
  queryTurnaroundReport,
  queryTurnaroundTrend,
  turnaroundReportRows
} from "../../../src/views/tjfx/components/zzsjtjfx/mock.js";

const currentDir = dirname(fileURLToPath(import.meta.url));
const viewSourcePath = resolve(currentDir, "../../../src/views/tjfx/components/zzsjtjfx/index.vue");
const chartSourcePath = resolve(currentDir, "../../../src/views/tjfx/components/zzsjtjfx/components/TurnaroundTrendChart.vue");

test("createCurrentMonthDateRange returns month start through today", () => {
  const range = createCurrentMonthDateRange(new Date("2026-06-10T08:30:00"));

  assert.deepEqual(range, ["2026-06-01", "2026-06-10"]);
});

test("queryTurnaroundReport filters rows by the Figma filter bar fields", () => {
  const result = queryTurnaroundReport({
    date: ["2022-10-24", "2022-11-15"],
    statisticType: "专业",
    specialtyType: "生化",
    groupName: "小组1",
    projectName: "全部",
    visitType: "门诊"
  });

  assert.equal(result.code, 200);
  assert.ok(result.data.records.length > 0);
  assert.ok(
    result.data.records.every(
      (row) =>
        row.statisticType === "专业" &&
        row.specialtyType === "生化" &&
        row.groupName === "小组1" &&
        row.visitType === "门诊"
    )
  );
});

test("queryTurnaroundReport returns paged records while preserving total", () => {
  const firstPage = queryTurnaroundReport({
    date: ["2026-06-01", "2026-06-10"],
    statisticType: "专业",
    specialtyType: "生化",
    groupName: "小组1",
    projectName: "全部",
    visitType: "门诊",
    pageNum: 1,
    pageSize: 10
  });
  const secondPage = queryTurnaroundReport({
    date: ["2026-06-01", "2026-06-10"],
    statisticType: "专业",
    specialtyType: "生化",
    groupName: "小组1",
    projectName: "全部",
    visitType: "门诊",
    pageNum: 2,
    pageSize: 10
  });

  assert.equal(firstPage.data.total, 100);
  assert.equal(firstPage.data.records.length, 10);
  assert.equal(secondPage.data.total, 100);
  assert.equal(secondPage.data.records.length, 10);
  assert.notEqual(firstPage.data.records[0].id, secondPage.data.records[0].id);
});

test("queryTurnaroundOverview returns the four Figma summary cards", () => {
  const overview = queryTurnaroundOverview({
    date: ["2022-10-24", "2022-11-15"],
    statisticType: "专业",
    specialtyType: "生化",
    groupName: "小组1",
    projectName: "全部",
    visitType: "门诊"
  });

  assert.deepEqual(
    overview.data.cards.map((item) => item.label),
    ["总标本数量", "达标率", "加权平均TAT", "超时标本"]
  );
  assert.equal(overview.data.cards[0].value, 50);
  assert.equal(overview.data.cards[1].value, 40);
  assert.equal(overview.data.cards[2].value, 7);
  assert.equal(overview.data.cards[3].value, 3);
});

test("queryTurnaroundTrend returns chart data with minute unit and day dimension", () => {
  const trend = queryTurnaroundTrend({
    dimension: "day",
    statisticType: "专业",
    specialtyType: "生化",
    groupName: "小组1",
    projectName: "全部",
    visitType: "门诊"
  });

  assert.equal(trend.code, 200);
  assert.equal(trend.data.unit, "分钟(min)");
  assert.deepEqual(trend.data.xAxisData, ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06"]);
  assert.equal(trend.data.series[0].name, "中位数TAT");
  assert.deepEqual(
    trend.data.series[0].data.map((item) => item.value),
    [28, 34, 20, 17, 31, 24]
  );
});

test("turnaround report rows expose all Figma table columns", () => {
  const sample = turnaroundReportRows[0];
  const expectedKeys = [
    "statisticType",
    "visitType",
    "projectName",
    "sampleTotal",
    "preMedian",
    "preP90",
    "labMedian",
    "labP90",
    "totalMedian",
    "totalP90"
  ];

  assert.deepEqual(
    Object.keys(sample).filter((key) => expectedKeys.includes(key)),
    expectedKeys
  );
});

test("turnaround report passes headerCellStyle as a ShowTable-compatible function", () => {
  const source = readFileSync(viewSourcePath, "utf8");

  assert.match(source, /const\s+reportTableStyle\s*=\s*\([^)]*\)\s*=>\s*\(\{/);
  assert.match(source, /:header-cell-style="reportTableStyle"/);
});

test("turnaround view uses current month defaults and local pagination controls", () => {
  const source = readFileSync(viewSourcePath, "utf8");

  assert.match(source, /date:\s*createCurrentMonthDateRange\(\)/);
  assert.match(source, /queryTurnaroundReport\(\{\s*\.\.\.activeQuery\.value,\s*pageNum:\s*reportPage\.currentPage,/s);
  assert.match(source, /<Pagination[\s\S]*@on-change="handleReportPageChange"/);
  assert.match(source, /:pagination-is-show="false"/);
});

test("turnaround layout gives the report table more vertical weight than the trend chart baseline", () => {
  const viewSource = readFileSync(viewSourcePath, "utf8");
  const source = readFileSync(chartSourcePath, "utf8");

  assert.match(viewSource, /\.turnaround-page\s*\{[\s\S]*display:\s*flex;[\s\S]*flex-direction:\s*column;/);
  assert.match(viewSource, /\.turnaround-filter\s*\{[\s\S]*flex:\s*0\s+0\s+auto;/);
  assert.match(viewSource, /\.turnaround-content\s*\{[\s\S]*flex:\s*1\s+1\s+auto;[\s\S]*min-height:\s*0;/);
  assert.match(viewSource, /\.report-table\s*\{[\s\S]*height:\s*440px;/);
  assert.match(viewSource, /\.turnaround-chart-section\s*\{[\s\S]*flex:\s*1\s+1\s+220px;[\s\S]*min-height:\s*220px;/);
  assert.match(source, /\.turnaround-chart\s*\{[\s\S]*flex:\s*1\s+1\s+auto;[\s\S]*height:\s*100%;[\s\S]*min-height:\s*220px;/);
  assert.match(source, /\.turnaround-chart\s*\{[\s\S]*padding-top:\s*4px;/);
  assert.match(source, /\.turnaround-chart\s*\{[\s\S]*gap:\s*12px;/);
  assert.match(source, /\.turnaround-chart-unit\s*\{[\s\S]*height:\s*20px;/);
  assert.match(source, /\.turnaround-chart-canvas-wrap\s*\{[\s\S]*flex:\s*1\s+1\s+0;/);
});

test("turnaround trend chart aligns y labels under the unit and keeps 28px before the first x label", () => {
  const source = readFileSync(chartSourcePath, "utf8");

  assert.match(source, /const\s+yAxisLabels\s*=\s*\[40,\s*30,\s*20,\s*10,\s*0\];/);
  assert.match(source, /<span[\s\S]*v-for="label in yAxisLabels"[\s\S]*class="turnaround-y-axis-label"/);
  assert.match(source, /grid:\s*\{[\s\S]*left:\s*48,/);
  assert.match(source, /grid:\s*\{[\s\S]*right:\s*64,/);
  assert.match(source, /containLabel:\s*false/);
  assert.match(source, /xAxis:\s*\{[\s\S]*boundaryGap:\s*false/);
  assert.match(source, /xAxis:\s*\{[\s\S]*axisLabel:\s*\{[\s\S]*align:\s*"left"/);
  assert.match(source, /xAxis:\s*\{[\s\S]*axisLabel:\s*\{[\s\S]*showMinLabel:\s*true,/);
  assert.match(source, /xAxis:\s*\{[\s\S]*axisLabel:\s*\{[\s\S]*showMaxLabel:\s*true,/);
  assert.match(source, /xAxis:\s*\{[\s\S]*axisLabel:\s*\{[\s\S]*hideOverlap:\s*false/);
  assert.match(source, /yAxis:\s*\{[\s\S]*axisLabel:\s*\{[\s\S]*show:\s*false/);
  assert.match(source, /\.turnaround-y-axis-labels\s*\{[\s\S]*left:\s*0;/);
  assert.match(source, /\.turnaround-y-axis-labels\s*\{[\s\S]*width:\s*20px;/);
  assert.match(source, /\.turnaround-y-axis-labels\s*\{[\s\S]*top:\s*10px;/);
  assert.match(source, /\.turnaround-y-axis-labels\s*\{[\s\S]*bottom:\s*14px;/);
  assert.match(source, /\.turnaround-y-axis-labels\s*\{[\s\S]*align-items:\s*flex-end;/);
});
