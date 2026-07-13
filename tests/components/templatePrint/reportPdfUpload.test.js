import test from "node:test";
import assert from "node:assert/strict";

import {
  buildUploadReportParams
} from "../../../src/components/templatePrint/composables/reportPdfUpload.js";

test("buildUploadReportParams converts all rendered image pages into one PDF payload", async () => {
  const converterCalls = [];
  const canvasInstanceMap = {
    sampleA: {
      instance: {
        command: {
          getOptions: () => ({
            printPixelRatio: 3
          }),
          getImage: async ({ pixelRatio }) => {
            assert.equal(pixelRatio, 3);
            return ["page-1", "page-2", "page-3"];
          }
        }
      }
    }
  };

  const params = await buildUploadReportParams(canvasInstanceMap, {
    convertImagesToPDF: async (images) => {
      converterCalls.push(images);
      return "pdf-base64-content";
    }
  });

  assert.deepEqual(converterCalls, [["page-1", "page-2", "page-3"]]);
  assert.deepEqual(params, [{
    id: "sampleA",
    content: "pdf-base64-content"
  }]);
});

test("buildUploadReportParams skips instances without rendered pages", async () => {
  const params = await buildUploadReportParams({
    sampleA: {
      instance: {
        command: {
          getOptions: () => ({}),
          getImage: async () => []
        }
      }
    }
  }, {
    convertImagesToPDF: async () => {
      throw new Error("converter should not run without pages");
    }
  });

  assert.deepEqual(params, []);
});

test("buildUploadReportParams preserves native horizontal pages without booklet canvas composition", async () => {
  const previousDocument = globalThis.document;
  const previousImage = globalThis.Image;
  const converterCalls = [];
  let canvasCreationCount = 0;

  globalThis.Image = class {
    set src(value) {
      this._src = value;
      this.naturalWidth = 2970;
      this.naturalHeight = 2100;
      this.width = 2970;
      this.height = 2100;
      this.onload?.();
    }
  };
  globalThis.document = {
    createElement: (tagName) => {
      if (tagName !== "canvas") {
        throw new Error(`unexpected element: ${tagName}`);
      }

      canvasCreationCount += 1;
      return {
        width: 0,
        height: 0,
        getContext: () => ({
          set fillStyle(value) {
            this._fillStyle = value;
          },
          fillRect: () => {},
          drawImage: () => {}
        }),
        toDataURL: () => "booklet-page"
      };
    }
  };

  try {
    const params = await buildUploadReportParams({
      sampleA: {
        printOption: {
          mode: "native"
        },
        instance: {
          command: {
            getOptions: () => ({
              paperDirection: "horizontal",
              printPixelRatio: 3
            }),
            getImage: async () => ["raw-page"]
          }
        }
      }
    }, {
      convertImagesToPDF: async (images) => {
        converterCalls.push(images);
        return "pdf-base64-content";
      }
    });

    assert.equal(canvasCreationCount, 0);
    assert.deepEqual(converterCalls, [["raw-page"]]);
    assert.deepEqual(params, [{
      id: "sampleA",
      content: "pdf-base64-content"
    }]);
  } finally {
    globalThis.document = previousDocument;
    globalThis.Image = previousImage;
  }
});

test("buildUploadReportParams composes horizontal template pages before converting to PDF", async () => {
  const previousDocument = globalThis.document;
  const previousImage = globalThis.Image;
  const drawImageCalls = [];
  const fillRectCalls = [];
  let toDataUrlCount = 0;
  const getImageCalls = [];
  const converterCalls = [];

  globalThis.Image = class {
    set src(value) {
      this._src = value;
      this.naturalWidth = 2970;
      this.naturalHeight = 2100;
      this.width = 2970;
      this.height = 2100;
      this.onload?.();
    }
  };
  globalThis.document = {
    createElement: (tagName) => {
      if (tagName !== "canvas") {
        throw new Error(`unexpected element: ${tagName}`);
      }

      return {
        width: 0,
        height: 0,
        getContext: () => ({
          set fillStyle(value) {
            this._fillStyle = value;
          },
          fillRect: (...args) => fillRectCalls.push(args),
          drawImage: (...args) => drawImageCalls.push(args)
        }),
        toDataURL: () => {
          toDataUrlCount += 1;
          return `composed-${toDataUrlCount}`;
        }
      };
    }
  };

  try {
    const params = await buildUploadReportParams({
      sampleA: {
        instance: {
          command: {
            getOptions: () => ({
              paperDirection: "horizontal",
              printPixelRatio: 4
            }),
            getImage: async (options) => {
              getImageCalls.push(options);
              return ["raw-page"];
            }
          }
        }
      }
    }, {
      convertImagesToPDF: async (images) => {
        converterCalls.push(images);
        return "pdf-base64-content";
      }
    });

    assert.deepEqual(getImageCalls, [{
      pixelRatio: 4,
      mode: "print"
    }]);
    assert.deepEqual(fillRectCalls, [[0, 0, 2100, 2970]]);
    assert.equal(drawImageCalls.length, 1);
    assert.equal(drawImageCalls[0][1], 0);
    assert.equal(drawImageCalls[0][2], 0);
    assert.equal(drawImageCalls[0][3], 2100);
    assert.equal(drawImageCalls[0][4], 1484.8484848484848);
    assert.deepEqual(converterCalls, [["composed-1"]]);
    assert.deepEqual(params, [{
      id: "sampleA",
      content: "pdf-base64-content"
    }]);
  } finally {
    globalThis.document = previousDocument;
    globalThis.Image = previousImage;
  }
});
