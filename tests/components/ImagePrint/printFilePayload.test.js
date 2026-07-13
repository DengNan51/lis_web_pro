import test from "node:test";
import assert from "node:assert/strict";

import {
  arrayBufferToBase64,
  fetchPdfAsBase64
} from "../../../src/components/ImagePrint/printFilePayload.js";

test("arrayBufferToBase64 converts PDF bytes for print service payloads", () => {
  const bytes = new Uint8Array([0x25, 0x50, 0x44, 0x46]);

  assert.equal(arrayBufferToBase64(bytes.buffer), "JVBERg==");
});

test("fetchPdfAsBase64 reads browser-local blob URLs before sending to print service", async () => {
  let requestedUrl = "";

  const base64 = await fetchPdfAsBase64("blob:http://localhost/report", async (url) => {
    requestedUrl = url;

    return {
      ok: true,
      arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer
    };
  });

  assert.equal(requestedUrl, "blob:http://localhost/report");
  assert.equal(base64, "AQID");
});

