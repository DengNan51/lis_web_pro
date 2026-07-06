import test from "node:test";
import assert from "node:assert/strict";

import { ensurePrintServiceSuccess } from "../../../src/utils/printServiceResult.js";

test("ensurePrintServiceSuccess returns successful print service responses", () => {
  const response = { success: true, message: "ok" };

  assert.equal(ensurePrintServiceSuccess(response), response);
});

test("ensurePrintServiceSuccess throws the service message for business failures", () => {
  assert.throws(
    () => ensurePrintServiceSuccess({
      success: false,
      message: "处理打印文件失败: 在 WebClient 请求期间发生异常。"
    }),
    /WebClient/
  );
});
