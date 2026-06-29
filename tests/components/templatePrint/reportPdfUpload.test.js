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
