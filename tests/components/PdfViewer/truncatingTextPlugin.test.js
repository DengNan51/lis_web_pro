import test from "node:test";
import assert from "node:assert/strict";

import { getPlugins } from "../../../src/components/PdfViewer/plugins.js";

class TestElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.style = {};
    this.parentElement = null;
    this.id = "";
    this.innerHTML = "";
    this.innerText = "";
    this.textContent = "";
  }

  appendChild(child) {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }

  get firstElementChild() {
    return this.children[0] || null;
  }

  querySelector(selector) {
    if (!selector.startsWith("#")) return null;
    const targetId = selector.slice(1);
    return this.findById(targetId);
  }

  findById(targetId) {
    if (this.id === targetId) return this;

    for (const child of this.children) {
      const matched = child.findById(targetId);
      if (matched) return matched;
    }

    return null;
  }

  addEventListener() {}
}

const installDocumentShim = () => {
  const originalDocument = globalThis.document;
  globalThis.document = {
    createElement: (tagName) => new TestElement(tagName)
  };

  return () => {
    if (originalDocument === undefined) {
      delete globalThis.document;
      return;
    }

    globalThis.document = originalDocument;
  };
};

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

test("PdfViewer truncate overflow UI clamps text to two lines", async () => {
  const cleanupDocument = installDocumentShim();
  const plugins = getPlugins();
  const rootElement = document.createElement("div");

  try {
    await plugins.text.ui({
      value: "abcdef",
      schema: {
        id: "schema-1",
        truncateOverflow: true,
        width: 20,
        fontSize: 12
      },
      mode: "viewer",
      rootElement,
      options: {},
      _cache: new Map()
    });

    const textBlock = rootElement.querySelector("#text-schema-1");

    assert.equal(textBlock.style.whiteSpace, "normal");
    assert.equal(textBlock.style.wordBreak, "break-word");
    assert.equal(textBlock.style.display, "-webkit-box");
    assert.equal(textBlock.style.WebkitBoxOrient, "vertical");
    assert.equal(textBlock.style.WebkitLineClamp, "2");
  } finally {
    cleanupDocument();
  }
});
