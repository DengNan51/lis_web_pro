import test from "node:test";
import assert from "node:assert/strict";

import { getPlugins } from "../../../src/components/PdfViewer/plugins.js";

test("PdfViewer text plugins expose truncate overflow control", () => {
  const plugins = getPlugins();
  const panelProps = {
    activeSchema: { id: "text-1" },
    options: {},
    i18n: (key) => key
  };
  const textPanelSchema = plugins.text.propPanel.schema(panelProps);
  const multiVariablePanelSchema = plugins["Multi-Variable Text"].propPanel.schema(panelProps);

  assert.equal(textPanelSchema.truncateOverflow.type, "boolean");
  assert.equal(textPanelSchema.truncateOverflow.widget, "UseTruncateOverflow");
  assert.equal(multiVariablePanelSchema.truncateOverflow.type, "boolean");
  assert.equal(plugins.multiVariableText, plugins["Multi-Variable Text"]);
});
