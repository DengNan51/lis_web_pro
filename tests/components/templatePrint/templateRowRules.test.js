import test from "node:test";
import assert from "node:assert/strict";

import {
  getEffectiveGroupLine,
  hasMissingDatasetImageData
} from "../../../src/components/templatePrint/composables/templateRowRules.js";

const getBindingValue = (data, dataSourceName, bindingPath) => {
  const rows = data[dataSourceName];
  return Array.isArray(rows) && rows.length > 0 ? rows[0][bindingPath] : undefined;
};

test("effective group line uses imageRule when a dataset image value is missing", () => {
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
  }, true), 15);
});

test("effective group line keeps configured value when imageRule is disabled", () => {
  assert.equal(getEffectiveGroupLine({
    groupLine: 10,
    imageRule: {
      enabled: false,
      groupLine: 15
    }
  }, true), 10);
});
