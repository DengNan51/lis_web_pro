import test from "node:test";
import assert from "node:assert/strict";

import {
  printPdfUrlsByService
} from "../../../src/components/ImagePrint/printPdfService.js";

test("printPdfUrlsByService merges pdf URLs before sending them to the LIS print service", async () => {
  const steps = [];

  const result = await printPdfUrlsByService(
    ["http://example.test/a.pdf", "http://example.test/b.pdf"],
    {
      mergePDFs: async (urls) => {
        steps.push(["merge", urls]);
        return "blob:http://localhost/merged";
      },
      setPrintablePdfUrl: (url) => {
        steps.push(["set-url", url]);
      },
      printFileByService: async (serviceType) => {
        steps.push(["print", serviceType]);
        return { success: true };
      }
    }
  );

  assert.deepEqual(steps, [
    ["merge", ["http://example.test/a.pdf", "http://example.test/b.pdf"]],
    ["set-url", "blob:http://localhost/merged"],
    ["print", "tpl-print"]
  ]);
  assert.deepEqual(result, {
    printUrl: "blob:http://localhost/merged",
    printResult: { success: true }
  });
});

test("printPdfUrlsByService rejects empty PDF URL lists", async () => {
  await assert.rejects(
    () => printPdfUrlsByService([], {
      mergePDFs: async () => "blob:http://localhost/merged",
      setPrintablePdfUrl: () => {},
      printFileByService: async () => ({ success: true })
    }),
    /没有可打印的 PDF/
  );
});
