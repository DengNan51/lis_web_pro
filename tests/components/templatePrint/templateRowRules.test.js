import test from "node:test";
import assert from "node:assert/strict";

import {
  getDatasetImageDataState,
  getEffectiveGroupLine,
  getRuleRowCount,
  hasMissingDatasetImageData
} from "../../../src/components/templatePrint/composables/templateRowRules.js";

const getBindingValue = (data, dataSourceName, bindingPath) => {
  const rows = data[dataSourceName];
  return Array.isArray(rows) && rows.length > 0 ? rows[0][bindingPath] : undefined;
};

test("effective group line uses fixed row count when dataset image value is missing", () => {
  const templateData = {
    main: [{
      type: "image",
      extension: {
        extend: {
          bindAttr: {
            dataSourceName: "report",
            bindingPath: "signatureImage"
          },
          imageOption: {
            imageType: "dataset"
          }
        }
      }
    }]
  };

  const dataObj = {
    report: [{ signatureImage: "" }]
  };

  assert.equal(hasMissingDatasetImageData(templateData, dataObj, getBindingValue), true);
  assert.equal(getEffectiveGroupLine({
    groupLine: 10,
    imageRule: {
      enabled: true,
      groupLine: 15
    }
  }, {
    hasImageBinding: true,
    hasImageData: false
  }), 18);
});

test("effective group line uses fixed image row count when image data exists", () => {
  assert.equal(getEffectiveGroupLine({
    groupLine: 10,
    imageRule: {
      enabled: false,
      groupLine: 15
    }
  }, {
    hasImageBinding: true,
    hasImageData: true
  }), 12);
});

test("rule row count uses nested array length for single-record datasets", () => {
  const dataObj = {
    report: [{
      rows: [{ index: 1 }, { index: 2 }, { index: 3 }],
      comments: [{ index: "a" }]
    }]
  };

  assert.equal(getRuleRowCount(dataObj, { dataSetCode: "report" }), 3);
});

test("dataset image state checks all records for image data", () => {
  const templateData = {
    main: [{
      type: "image",
      extension: {
        extend: {
          bindAttr: {
            dataSourceName: "report",
            bindingPath: "signatureImage"
          },
          imageOption: {
            imageType: "dataset"
          }
        }
      }
    }]
  };

  const dataObj = {
    report: [
      { signatureImage: "" },
      { signatureImage: "data:image/png;base64,abc" }
    ]
  };

  const state = getDatasetImageDataState(templateData, dataObj);

  assert.equal(state.hasImageBinding, true);
  assert.equal(state.hasImageData, true);
  assert.equal(state.presentBindings.length, 1);
  assert.equal(state.missingBindings.length, 0);
});
