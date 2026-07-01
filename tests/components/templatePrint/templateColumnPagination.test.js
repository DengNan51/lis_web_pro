import test from "node:test";
import assert from "node:assert/strict";

import {
  buildPaginationPlan,
  createNoPaginationPlan,
  getColumnOffsetsForPage,
  getColumnPaginationPlan,
  getPagedColumnDataSource,
  splitDataForColumns
} from "../../../src/components/templatePrint/composables/templateColumnPagination.js";

test("column pagination expands pages by dynamic row column capacity", () => {
  const mainList = [{
    type: "table",
    trList: [{ id: "dynamic-row" }]
  }];
  const dataObj = {
    detailRows: Array.from({ length: 35 }, (_, index) => ({ index }))
  };
  const getDynamicRowAttr = (row) => row.id === "dynamic-row"
    ? {
        dataSource: "detailRows",
        itemColumnIndices: [0, 1, null]
      }
    : null;

  const plan = getColumnPaginationPlan(mainList, dataObj, 10, getDynamicRowAttr);

  assert.deepEqual(plan, {
    pageCount: 2,
    columnUsage: {
      detailRows: 2
    }
  });
});

test("paged column data source adds per-page column offset", () => {
  assert.deepEqual(getColumnOffsetsForPage({ detailRows: 2 }, 1), {
    detailRows: 2
  });
  assert.equal(
    getPagedColumnDataSource("detailRows", 1, { detailRows: 2 }),
    "detailRows_col3"
  );
});

test("pagination plan uses nested detail row length and dynamic columns", () => {
  const mainList = [{
    type: "table",
    trList: [{ id: "dynamic-row" }]
  }];
  const dataObj = {
    report: [{
      rows: Array.from({ length: 25 }, (_, index) => ({ index }))
    }]
  };
  const getDynamicRowAttr = (row) => row.id === "dynamic-row"
    ? {
        dataSource: "report",
        mainKey: "rows",
        isFlatArray: false,
        itemColumnIndices: [0, 1]
      }
    : null;

  const plan = buildPaginationPlan(mainList, dataObj, { groupLine: 10 }, getDynamicRowAttr);

  assert.equal(plan.reason, "configured");
  assert.equal(plan.rowsPerColumn, 10);
  assert.equal(plan.columnsPerPage, 2);
  assert.equal(plan.rowsPerPage, 20);
  assert.equal(plan.pageCount, 2);
  assert.deepEqual(plan.columnUsage, {
    report: 2
  });
  assert.deepEqual(plan.dataSources.report, {
    totalRows: 25,
    columnsPerPage: 2,
    rowsPerPage: 20,
    mainKeys: ["rows"],
    isFlatArray: false
  });
});

test("pagination plan does not auto estimate rows without groupLine", () => {
  const mainList = [{
    type: "table",
    trList: [
      { id: "header-row", height: 30 },
      { id: "dynamic-row", height: 30 }
    ]
  }];
  const dataObj = {
    detailRows: Array.from({ length: 35 }, (_, index) => ({ index }))
  };
  const getDynamicRowAttr = (row) => row.id === "dynamic-row"
    ? {
        dataSource: "detailRows",
        itemColumnIndices: [0, 1]
      }
    : null;

  const plan = buildPaginationPlan(mainList, dataObj, null, getDynamicRowAttr);

  assert.deepEqual(plan, createNoPaginationPlan("none"));
});

test("configured single page plan still supports splitting data into dynamic columns", () => {
  const mainList = [{
    type: "table",
    trList: [{ id: "dynamic-row" }]
  }];
  const dataObj = {
    report: [{
      patientName: "A",
      rows: Array.from({ length: 12 }, (_, index) => ({ index }))
    }]
  };
  const getDynamicRowAttr = (row) => row.id === "dynamic-row"
    ? {
        dataSource: "report",
        mainKey: "rows",
        isFlatArray: false,
        itemColumnIndices: [0, 1]
      }
    : null;

  const plan = buildPaginationPlan(mainList, dataObj, { groupLine: 10 }, getDynamicRowAttr);
  const result = splitDataForColumns(dataObj, plan);

  assert.equal(plan.reason, "none");
  assert.equal(plan.pageCount, 1);
  assert.equal(plan.rowsPerColumn, 10);
  assert.equal(plan.columnsPerPage, 2);
  assert.deepEqual(plan.columnUsage, {
    report: 2
  });
  assert.deepEqual(result.report_col0[0].rows.map((row) => row.index), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(result.report_col1[0].rows.map((row) => row.index), [10, 11]);
});

test("split data for columns supports nested detail arrays", () => {
  const dataObj = {
    report: [{
      patientName: "A",
      rows: Array.from({ length: 25 }, (_, index) => ({ index }))
    }]
  };
  const paginationPlan = {
    rowsPerColumn: 10,
    dataSources: {
      report: {
        mainKeys: ["rows"]
      }
    }
  };

  const result = splitDataForColumns(dataObj, paginationPlan);

  assert.equal(result.report_col0[0].patientName, "A");
  assert.deepEqual(result.report_col0[0].rows.map((row) => row.index), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(result.report_col1[0].rows.map((row) => row.index), [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
  assert.deepEqual(result.report_col2[0].rows.map((row) => row.index), [20, 21, 22, 23, 24]);
});

test("no pagination plan carries stable default shape", () => {
  assert.deepEqual(createNoPaginationPlan("none"), {
    reason: "none",
    rowsPerColumn: null,
    columnsPerPage: 1,
    rowsPerPage: null,
    pageCount: 1,
    pages: [{ pageIndex: 0, columns: [] }],
    columnUsage: {},
    dataSources: {}
  });
});
