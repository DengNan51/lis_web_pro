# Regenerate Report Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "重新生成报告" sample action that clears the existing report, queries and validates the latest server-side sample state, regenerates it through the existing preview upload path, and then pushes it to HIS.

**Architecture:** Keep `index.vue` as the UI composition surface. Put the ordered per-sample `clear -> query -> validate -> generate -> HIS` orchestration behind one pure utility interface with injected remote dependencies, reuse `resolvePrintPreviewReportUrl` for report generation, and add the new backend adapter beside the existing report APIs in `print.js`.

**Tech Stack:** Vue 3 Composition API, Element Plus, existing HTTP adapter, Node.js built-in test runner.

---

### Task 1: Define the regeneration flow through tests

**Files:**
- Create: `tests/views/ybjy/regenerateReportFlow.test.js`
- Create: `src/views/ybjy/utils/regenerateReportFlow.js`

- [ ] **Step 1: Write failing tests**

Test the public `regenerateReports(selectedSamples, dependencies)` interface for:

```js
await regenerateReports(selectedSamples, {
  fetchLatestSample,
  clearReport,
  generateReport,
  pushReportToHis
});
```

Assert that it rejects missing barcodes and non-integer report IDs before processing, then runs each sample in the strict order `clear -> query -> validate -> generate -> HIS`. Reject the latest row after clearing when `status` is not `4` or `canGenerateReport` is not `1`. Assert that generation receives a copied row with `reportUrl: ""`, and that processing stops at the first failed sample so later reports remain untouched.

- [ ] **Step 2: Verify RED**

Run:

```powershell
node --test tests/views/ybjy/regenerateReportFlow.test.js
```

Expected: FAIL because `regenerateReportFlow.js` does not exist.

- [ ] **Step 3: Implement the minimal flow**

Export one function and one typed error-by-properties convention:

```js
const createFlowError = (stage, sample, message, completed = [], cause) => {
  const error = new Error(message);
  error.stage = stage;
  error.sample = sample;
  error.completed = [...completed];
  error.cause = cause;
  return error;
};

const requireSuccess = async (request, stage, sample, completed) => {
  const response = await request;
  if (Number(response?.code) !== 0 && Number(response?.code) !== 200) {
    throw createFlowError(stage, sample, response?.message || "接口调用失败", completed);
  }
  return response;
};

export const regenerateReports = async (selectedSamples, deps = {}) => {
  for (const selectedSample of selectedSamples) {
    if (!selectedSample.barCode) throw createFlowError("query", selectedSample, "样本条码不能为空");
    if (!Number.isInteger(Number(selectedSample.id))) throw createFlowError("preflight", selectedSample, "报告ID必须为整数");
  }

  const completed = [];

  for (const selectedSample of selectedSamples) {
    await requireSuccess(deps.clearReport([Number(selectedSample.id)]), "clear", selectedSample, completed);
    const latestSample = await deps.fetchLatestSample(selectedSample);
    const sample = { ...selectedSample, ...latestSample };

    if (String(sample.status) !== "4") throw createFlowError("preflight", sample, "原报告已清除，但样本未审核", completed);
    if (String(sample.canGenerateReport) !== "1") throw createFlowError("preflight", sample, "原报告已清除，但样本不允许生成报告", completed);

    const generated = await deps.generateReport({ ...sample, reportUrl: "" });
    if (!generated?.reportUrl) throw createFlowError("generate", sample, "未获取到新报告地址", completed);
    await requireSuccess(deps.pushReportToHis([String(sample.id)]), "his", sample, completed);
    completed.push({ id: sample.id, barCode: sample.barCode, reportUrl: generated.reportUrl });
  }

  return completed;
};
```

Errors must include `stage`, `sample`, and a user-facing message so the page can explain whether query, clear, generation, or HIS push failed.

- [ ] **Step 4: Verify GREEN**

Run the same test command and expect all regeneration flow tests to pass.

### Task 2: Add the backend adapter

**Files:**
- Modify: `src/api/server/print.js`

- [ ] **Step 1: Add the request wrapper**

```js
export const regenerateReport = (ids) => {
  return http.request("post", "/labReport/regenerateReport", { data: ids });
};
```

The flow will send one integer ID per request as `[Number(id)]`, matching the OpenAPI array contract while limiting failure impact.

### Task 3: Wire the Vue page

**Files:**
- Modify: `src/views/ybjy/index.vue`

- [ ] **Step 1: Add imports and minimal state**

Import `regenerateReport`, `regenerateReports`, and use a primitive busy ref to block duplicate actions.

- [ ] **Step 2: Add strict latest-row lookup**

Call `/sampleCheck/searchByBarCode` with exact barcode search, current group and date scope, but without the current status filter. Treat non-success responses, missing results, and ID mismatches as hard failures; never fall back to stale list data.

- [ ] **Step 3: Add the action handler**

After selection validation and user confirmation, invoke `regenerateReports`. Generate through:

```js
resolvePrintPreviewReportUrl(
  { ...latestSample, reportUrl: "" },
  { openTemplatePrint }
)
```

Use `uploadPushHis: false` from the existing preview utility and then explicitly call `reportPassInHIS`. Refresh while preserving selection only after complete success.

- [ ] **Step 4: Add the dropdown item**

Place `重新生成报告` immediately after `回传HIS`, disable it while processing, and map it to the new handler in `handleAction`.

### Task 4: Verify the complete change

**Files:**
- Test: `tests/views/ybjy/regenerateReportFlow.test.js`
- Test: `tests/views/ybjy/printPreviewReport.test.js`
- Test: `tests/views/ybjy/auditReportPush.test.js`
- Test: `tests/views/ybjy/reportGeneration.test.js`

- [ ] **Step 1: Run focused tests**

```powershell
node --test tests/views/ybjy/regenerateReportFlow.test.js tests/views/ybjy/printPreviewReport.test.js tests/views/ybjy/auditReportPush.test.js tests/views/ybjy/reportGeneration.test.js
```

Expected: all tests pass with zero failures.

- [ ] **Step 2: Run type checking**

```powershell
npm run type-check
```

Expected: exit code 0, or document pre-existing diagnostics separately. Do not run any production build command.

- [ ] **Step 3: Review the diff**

Confirm no stale-row fallback exists in the regeneration path, no report is reused after clearing, HIS is never called before a new URL is returned, and no unrelated files changed.
