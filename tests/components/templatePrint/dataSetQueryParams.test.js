import test from "node:test";
import assert from "node:assert/strict";

import {
  buildDataSetQueryParams,
  isRoutineInspectionDataSet
} from "../../../src/components/templatePrint/composables/dataSetQueryParams.js";

test("isRoutineInspectionDataSet matches routine inspection summary and item dataset", () => {
  assert.equal(isRoutineInspectionDataSet("cgjyhz,cgjyxm"), true);
});

test("buildDataSetQueryParams omits barCode and labId for routine inspection dataset", () => {
  const params = buildDataSetQueryParams({
    dataSetId: "cgjyhz,cgjyxm",
    templateId: "tpl-1",
    mainId: "first-sample",
    itemId: "current-sample",
    searchParams: {
      barCode: "B001",
      labId: "search-lab-id",
      reportType: "preview"
    }
  });

  assert.deepEqual(params, {
    tplId: "tpl-1",
    id: "current-sample",
    reportType: "preview"
  });
});

test("buildDataSetQueryParams preserves existing params for other datasets", () => {
  const params = buildDataSetQueryParams({
    dataSetId: "otherDataset",
    templateId: "tpl-1",
    mainId: "first-sample",
    itemId: "current-sample",
    searchParams: {
      barCode: "B001",
      reportType: "preview"
    }
  });

  assert.deepEqual(params, {
    tplId: "tpl-1",
    id: "first-sample",
    labId: "current-sample",
    barCode: "B001",
    reportType: "preview"
  });
});
