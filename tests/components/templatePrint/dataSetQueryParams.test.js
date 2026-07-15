import test from "node:test";
import assert from "node:assert/strict";

import {
  getRuleRowCount,
  parseTemplateRuleConfig
} from "../../../src/components/templatePrint/composables/templateRowRules.js";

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

test("buildDataSetQueryParams omits barCode but preserves labId when routine inspection includes cgjyhzcs", () => {
  const params = buildDataSetQueryParams({
    dataSetId: "cgjyhz,cgjyhzcs,cgjyxm",
    templateId: "2018558843444948992",
    mainId: "first-sample",
    itemId: "current-sample",
    searchParams: {
      barCode: null,
      reportType: "preview"
    }
  });

  assert.deepEqual(params, {
    tplId: "2018558843444948992",
    id: "first-sample",
    labId: "current-sample",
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

test("template row rules accept develop print.vue dataSetCode aliases", () => {
  const ruleConfig = parseTemplateRuleConfig(JSON.stringify({
    dataSetCode: "detailRows",
    autoGroup: true
  }));

  const rowCount = getRuleRowCount({
    detailRows: [{ id: 1 }, { id: 2 }],
    otherRows: [{ id: 3 }]
  }, ruleConfig);

  assert.equal(rowCount, 2);
});
