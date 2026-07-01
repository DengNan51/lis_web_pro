import test from "node:test";
import assert from "node:assert/strict";

import {
  CONFIG_MODES,
  DEFAULT_FIELD_CONFIG,
  applyDefaultStyles,
  createDefaultDynamicTableConfig,
  getFieldTypeStyle,
  validateStyleValue
} from "../../../src/components/templatePrint/composables/dynamicTableConstants.js";

test("dynamic table constants expose develop print.vue helper surface", () => {
  assert.equal(CONFIG_MODES.MIXED, "mixed");
  assert.equal(DEFAULT_FIELD_CONFIG.KEY_FIELD, "columnKey");
  assert.deepEqual(getFieldTypeStyle("NUMERIC"), {
    width: 80,
    align: "right",
    fontSize: 12,
    bold: false
  });
  assert.deepEqual(applyDefaultStyles({ bold: true }), {
    width: 100,
    align: "left",
    fontSize: 12,
    bold: true
  });
  assert.equal(validateStyleValue("width", 120), true);

  const config = createDefaultDynamicTableConfig();
  assert.equal(config.isDynamic, false);
  assert.equal(config.config.headerConfig.dataSourceName, "");
});
