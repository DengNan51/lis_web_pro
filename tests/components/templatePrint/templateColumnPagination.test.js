import test from "node:test";
import assert from "node:assert/strict";

import {
  getColumnOffsetsForPage,
  getColumnPaginationPlan,
  getPagedColumnDataSource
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
