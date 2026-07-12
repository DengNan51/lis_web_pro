# templatePrint Native Image Browser Print Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将上游 `a32cb2bf` 的原生图片 iframe 打印同步到拆分后的 `templatePrint`，并保留横向小册子与批量上传行为。

**Architecture:** `usePrinter.js` 保持批量编排的唯一外部接口，新增 `browserImagePrinter.js` 隐藏 iframe 文档和生命周期。两种打印方式共用页面导出与缩放恢复流程，横向页面在进入浏览器打印模块前继续由 `printBookletLayout.js` 合成为 A4 上半页。

**Tech Stack:** Vue 3 Composition API、JavaScript ES Modules、Node.js `node:test`、`@hufe921/canvas-editor`

---

## File Map

- Create: `src/components/templatePrint/composables/browserImagePrinter.js` - 浏览器图片打印文档与 iframe 生命周期。
- Modify: `src/components/templatePrint/composables/usePrinter.js` - 页面导出、模式编排、缩放恢复和错误语义。
- Modify: `tests/components/templatePrint/printBookletLayout.test.js` - 外部 `executePrint` 行为回归。
- Create: `tests/components/templatePrint/browserImagePrinter.test.js` - 浏览器打印模块的方向和清理测试。
- Verify: `docs/superpowers/specs/2026-07-12-template-print-native-image-browser-print-design.md` - 已批准设计。

### Task 1: Drive Native Image Printing Through the Existing Interface

**Files:**
- Modify: `tests/components/templatePrint/printBookletLayout.test.js`
- Create: `src/components/templatePrint/composables/browserImagePrinter.js`
- Modify: `src/components/templatePrint/composables/usePrinter.js`

- [ ] **Step 1: Replace the old native-command test with a failing browser-image test**

The test must provide a vertical editor instance whose `getImage()` returns two pages, then assert:

```javascript
assert.equal(nativePrintCount, 0);
assert.deepEqual(pageScaleCalls, [1, 2]);
assert.equal(writtenHtml[0].includes('@page { size: portrait; margin: 0; }'), true);
assert.equal(writtenHtml[0].includes('src="native-page-1"'), true);
assert.equal(writtenHtml[0].includes('src="native-page-2"'), true);
assert.equal(printed, true);
assert.equal(afterPrintScheduled, true);
```

- [ ] **Step 2: Run the focused test and verify RED**

```powershell
node --test --test-name-pattern="non-horizontal" tests/components/templatePrint/printBookletLayout.test.js
```

Expected: FAIL because the current implementation calls `instance.command.executePrint()` and never writes an iframe document.

- [ ] **Step 3: Add the browser image printer module**

Expose one factory:

```javascript
export function createBrowserImagePrinter(dependencies = {}) {
  return {
    printNativeImages: async (base64List, options = {}) => {},
    printPortraitImages: async (base64List) => {}
  };
}
```

Its implementation must keep document/window/timer access behind the module, wait for images, write the two approved CSS profiles, print, and register idempotent cleanup.

- [ ] **Step 4: Route both modes through exported pages**

In `usePrinter.js`, create the browser printer once and route:

```javascript
if (isHorizontalPrint(options)) {
  const composedBase64List = await composeTopHalfA4Images(base64List);
  await printPortraitImages(composedBase64List);
} else {
  await printNativeImages(base64List, options);
}
```

Keep the public `executePrint(canvasInstanceMap, onAfterPrint)` interface unchanged.

- [ ] **Step 5: Run the focused test and verify GREEN**

```powershell
node --test --test-name-pattern="non-horizontal" tests/components/templatePrint/printBookletLayout.test.js
```

Expected: the new native browser-image test passes.

### Task 2: Guarantee Scale Restoration on Native Export Failure

**Files:**
- Modify: `tests/components/templatePrint/printBookletLayout.test.js`
- Modify: `src/components/templatePrint/composables/usePrinter.js`

- [ ] **Step 1: Add a failing export-error test**

Use a vertical instance whose `getImage()` throws after scale changes from 2 to 1. Assert:

```javascript
assert.deepEqual(pageScaleCalls, [1, 2]);
assert.equal(afterPrintScheduled, false);
```

- [ ] **Step 2: Run the test and verify RED**

```powershell
node --test --test-name-pattern="restores scale" tests/components/templatePrint/printBookletLayout.test.js
```

Expected: FAIL until image export and printing are wrapped by a shared `try/finally`.

- [ ] **Step 3: Centralize per-instance page execution**

Add a private helper in `usePrinter.js` that temporarily sets scale 1, normalizes and validates the `getImage()` result, invokes the selected page printer, and restores the original scale in `finally`.

- [ ] **Step 4: Run the focused tests and verify GREEN**

```powershell
node --test tests/components/templatePrint/printBookletLayout.test.js
```

Expected: native success, native failure, and existing horizontal booklet tests all pass.

### Task 3: Cover the Browser Printer Interface

**Files:**
- Create: `tests/components/templatePrint/browserImagePrinter.test.js`
- Modify: `src/components/templatePrint/composables/browserImagePrinter.js`

- [ ] **Step 1: Add a landscape native-document test**

Instantiate the module with local document/window/timer stand-ins and call:

```javascript
await printer.printNativeImages(["page-1"], { paperDirection: "horizontal" });
```

Assert that the document contains `@page { size: landscape; margin: 0; }`, viewport-sized images, and `object-fit: contain`.

- [ ] **Step 2: Run the test and verify RED**

```powershell
node --test tests/components/templatePrint/browserImagePrinter.test.js
```

Expected: FAIL until horizontal paper direction resolves to landscape through the module interface.

- [ ] **Step 3: Implement direction resolution and cleanup assertions**

Map only `paperDirection === 'horizontal'` to `landscape`; all other values use `portrait`. Register `afterprint`, focus, and timeout cleanup paths with one idempotent cleanup function.

- [ ] **Step 4: Run the browser printer tests and verify GREEN**

```powershell
node --test tests/components/templatePrint/browserImagePrinter.test.js
```

Expected: all browser printer tests pass.

### Task 4: Verify the Complete Change

- [ ] **Step 1: Run syntax checks**

```powershell
node --check src/components/templatePrint/composables/browserImagePrinter.js
node --check src/components/templatePrint/composables/usePrinter.js
```

- [ ] **Step 2: Run all templatePrint tests**

```powershell
node --test tests/components/templatePrint/dataSetQueryParams.test.js tests/components/templatePrint/dynamicTableConstants.test.js tests/components/templatePrint/printBookletLayout.test.js tests/components/templatePrint/browserImagePrinter.test.js tests/components/templatePrint/reportPdfUpload.test.js tests/components/templatePrint/templateColumnPagination.test.js tests/components/templatePrint/templateRowRules.test.js
```

- [ ] **Step 3: Run Vue type checking**

```powershell
npm run type-check
```

If unrelated existing diagnostics prevent a clean result, record them separately. Do not run a production build.

- [ ] **Step 4: Verify encoding, line endings, and diff scope**

```powershell
& 'C:\Program Files\Git\usr\bin\file.exe' --mime-encoding src/components/templatePrint/composables/browserImagePrinter.js src/components/templatePrint/composables/usePrinter.js tests/components/templatePrint/browserImagePrinter.test.js tests/components/templatePrint/printBookletLayout.test.js
git diff --check
git status --short
```

Expected: code and Markdown files are UTF-8 or US-ASCII without BOM, no whitespace errors, and only the approved design, plan, runtime, and test files are changed.

No commit or production build is included because the user requested implementation in the current workspace but did not request a commit or build.
