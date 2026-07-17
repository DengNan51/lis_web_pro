import test from "node:test";
import assert from "node:assert/strict";

import {
  collapseMissingDatasetImages,
  getDatasetImageDataState,
  getRenderGroupLine,
  getRuleRowCount,
  getSwitchGroupLine,
  hasMissingDatasetImageData
} from "../../../src/components/templatePrint/composables/templateRowRules.js";

const getBindingValue = (data, dataSourceName, bindingPath) => {
  const rows = data[dataSourceName];
  return Array.isArray(rows) && rows.length > 0 ? rows[0][bindingPath] : undefined;
};

const createDatasetImage = (bindingPath, dataSourceName = "report") => ({
  type: "image",
  extension: {
    extend: {
      bindAttr: {
        dataSourceName,
        bindingPath
      },
      imageOption: {
        imageType: "dataset"
      }
    }
  }
});

test("render group line uses imageRule row count when dataset image value is missing", () => {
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
  assert.equal(getRenderGroupLine({
    groupLine: 10,
    imageRule: {
      enabled: true,
      groupLine: 15
    }
  }, {
    hasImageBinding: true,
    hasImageData: false
  }), 15);
});

test("render group line uses default with-image row count when image data exists", () => {
  assert.equal(getRenderGroupLine({
    groupLine: 10,
    imageRule: {
      enabled: false,
      groupLine: 15
    }
  }, {
    hasImageBinding: true,
    hasImageData: true
  }), 18);
});

test("switch group line only uses maxRows groupLine", () => {
  assert.equal(getSwitchGroupLine({
    groupLine: 10,
    imageRule: {
      groupLine: 12,
      withImageGroupLine: 18
    }
  }), 10);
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

test("collapse missing dataset images removes empty image elements", () => {
  const templateData = {
    main: [
      {
        type: "image",
        width: 120,
        height: 80,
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
      },
      {
        type: "text",
        value: "Report title"
      }
    ]
  };

  collapseMissingDatasetImages(templateData, {
    report: [{ signatureImage: "" }]
  });

  assert.deepEqual(templateData.main, [{
    type: "text",
    value: "Report title"
  }]);
});

test("collapse missing dataset images removes image-only table rows", () => {
  const imageCell = {
    type: "image",
    width: 120,
    height: 80,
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
  };
  const templateData = {
    main: [{
      type: "table",
      trList: [
        {
          tdList: [{
            value: [imageCell]
          }]
        },
        {
          tdList: [{
            value: [{
              type: "text",
              value: "Keep this row"
            }]
          }]
        }
      ]
    }]
  };

  collapseMissingDatasetImages(templateData, {
    report: [{ signatureImage: "" }]
  });

  assert.equal(templateData.main.length, 1);
  assert.equal(templateData.main[0].trList.length, 1);
  assert.equal(templateData.main[0].trList[0].tdList[0].value[0].value, "Keep this row");
});

test("dataset image state only uses configured pagination image fields", () => {
  const templateData = {
    main: [
      createDatasetImage("nested.primaryImage"),
      createDatasetImage("secondaryImage")
    ]
  };
  const dataObj = {
    report: [{
      nested: { primaryImage: " undefined " },
      secondaryImage: "data:image/png;base64,secondary"
    }]
  };

  const state = getDatasetImageDataState(templateData, dataObj, {
    paginationImageFields: [" primaryImage ", "primaryImage"]
  });

  assert.equal(state.usesPaginationImageFields, true);
  assert.deepEqual(state.configuredFields, ["primaryImage"]);
  assert.equal(state.hasImageData, false);
  assert.deepEqual(state.includedBindings.map((item) => item.bindingPath), ["nested.primaryImage"]);
  assert.deepEqual(state.ignoredBindings.map((item) => item.bindingPath), ["secondaryImage"]);
  assert.equal(getRenderGroupLine({ groupLine: 10 }, state), 12);
});

test("pagination image field string matches a full binding path", () => {
  const templateData = {
    main: [
      createDatasetImage("nested.primaryImage"),
      createDatasetImage("secondaryImage")
    ]
  };
  const dataObj = {
    report: [{
      nested: { primaryImage: "data:image/png;base64,primary" },
      secondaryImage: ""
    }]
  };

  const state = getDatasetImageDataState(templateData, dataObj, {
    paginationImageFields: " nested.primaryImage, nested.primaryImage "
  });

  assert.deepEqual(state.configuredFields, ["nested.primaryImage"]);
  assert.equal(state.hasImageData, true);
  assert.deepEqual(state.presentBindings.map((item) => item.bindingPath), ["nested.primaryImage"]);
  assert.equal(getRenderGroupLine({ groupLine: 10 }, state), 18);
});

test("configured pagination image fields without a matching binding use no-image mode", () => {
  const templateData = {
    main: [createDatasetImage("otherImage")]
  };
  const dataObj = {
    report: [{ otherImage: "data:image/png;base64,other" }]
  };

  const state = getDatasetImageDataState(templateData, dataObj, {
    paginationImageFields: ["primaryImage"]
  });

  assert.equal(state.hasImageBinding, true);
  assert.equal(state.hasImageData, false);
  assert.deepEqual(state.includedBindings, []);
  assert.deepEqual(state.ignoredBindings.map((item) => item.bindingPath), ["otherImage"]);
  assert.equal(getRenderGroupLine({ groupLine: 10 }, state), 12);
});

test("explicit pagination image mode uses no-image rows without a matched binding", () => {
  assert.equal(getRenderGroupLine({ groupLine: 10 }, {
    usesPaginationImageFields: true,
    hasImageBinding: false,
    hasImageData: false
  }), 18);
});

test("image null sentinels count as missing data", () => {
  const templateData = {
    main: [createDatasetImage("signatureImage")]
  };
  const dataObj = {
    report: [{ signatureImage: " Undefined " }]
  };

  assert.equal(hasMissingDatasetImageData(templateData, dataObj, getBindingValue), true);
});

test("image null sentinels are collapsed from template content", () => {
  const templateData = {
    main: [
      createDatasetImage("signatureImage"),
      { type: "text", value: "Keep" }
    ]
  };
  const dataObj = {
    report: [{ signatureImage: " NULL " }]
  };

  collapseMissingDatasetImages(templateData, dataObj);
  assert.deepEqual(templateData.main, [{ type: "text", value: "Keep" }]);
});
