import test from "node:test";
import assert from "node:assert/strict";

import { createPrintBatchesByPrintNum, expandRowsByPrintNum } from "../../src/hooks/pdfPrintUtils.js";

test("expandRowsByPrintNum repeats rows by positive printNum", () => {
  const rows = [
    { barCode: "A001", printNum: 3 },
    { barCode: "B001", printNum: 2 }
  ];

  const result = expandRowsByPrintNum(rows);

  assert.deepEqual(
    result.map((row) => row.barCode),
    ["A001", "A001", "A001", "B001", "B001"]
  );
});

test("expandRowsByPrintNum falls back to one copy for zero, missing, and invalid printNum", () => {
  const rows = [
    { barCode: "ZERO", printNum: 0 },
    { barCode: "MISSING" },
    { barCode: "NEGATIVE", printNum: -2 },
    { barCode: "TEXT", printNum: "abc" },
    { barCode: "DECIMAL", printNum: 2.7 }
  ];

  const result = expandRowsByPrintNum(rows);

  assert.deepEqual(
    result.map((row) => row.barCode),
    ["ZERO", "MISSING", "NEGATIVE", "TEXT", "DECIMAL"]
  );
});

test("createPrintBatchesByPrintNum creates one print batch per required copy", () => {
  const rows = [
    { barCode: "A001", printNum: 3 },
    { barCode: "B001", printNum: 1 },
    { barCode: "C001", printNum: 0 }
  ];

  const result = createPrintBatchesByPrintNum(rows);

  assert.deepEqual(
    result.map((batch) => batch.map((row) => row.barCode)),
    [["A001", "B001", "C001"], ["A001"], ["A001"]]
  );
});
