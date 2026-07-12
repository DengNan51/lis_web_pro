# Report Preview Native Landscape Print Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 让显式 native 的横向报告在样本检验报告预览中生成横向整页 PDF，并让 templatePrint 自身同步 a32 的浏览器图片打印行为。

**Architecture:** 新增纯逻辑 `printMode.js` 统一解析模板打印模式；渲染器把模板打印元数据保存在 `canvasInstanceMap`；PDF 上传与浏览器打印通过同一策略区分 native 和兼容小册子。`ImagePrint` 和 `/ybjy` 调用 Interface 保持不变。

**Tech Stack:** Vue 3 Composition API、JavaScript ES Modules、Node.js `node:test`、`@hufe921/canvas-editor`、jsPDF

---

## File Map

- Create: `src/components/templatePrint/composables/printMode.js` - 打印模式、方向和模板配置解析。
- Modify: `src/components/templatePrint/composables/useCanvasRenderer.js` - 保存每个实例对应的 `printOption`。
- Modify: `src/components/templatePrint/composables/reportPdfUpload.js` - native 横向报告跳过小册子合成。
- Modify: `src/components/templatePrint/composables/usePrinter.js` - 同步 a32 的 native 图片 iframe 打印。
- Create: `tests/components/templatePrint/printMode.test.js` - 打印策略纯逻辑测试。
- Modify: `tests/components/templatePrint/reportPdfUpload.test.js` - 报告 PDF native/booklet 回归测试。
- Modify: `tests/components/templatePrint/printBookletLayout.test.js` - native 浏览器打印和小册子兼容测试。

### Task 1: Define the Print Mode Policy

**Files:**
- Create: `tests/components/templatePrint/printMode.test.js`
- Create: `src/components/templatePrint/composables/printMode.js`

- [ ] **Step 1: Write failing policy tests**

```js
test("explicit native mode keeps a horizontal template out of booklet layout", () => {
  assert.equal(shouldUseBookletLayout(
    { paperDirection: "horizontal" },
    { mode: "native" }
  ), false);
});

test("legacy horizontal templates keep booklet layout without a configured mode", () => {
  assert.equal(shouldUseBookletLayout({ paperDirection: "horizontal" }), true);
});

test("native horizontal printing resolves landscape orientation", () => {
  assert.equal(resolveNativePrintOrientation({ paperDirection: "horizontal" }), "landscape");
});
```

- [ ] **Step 2: Run the policy test and verify RED**

Run:

```powershell
node --test tests/components/templatePrint/printMode.test.js
```

Expected: FAIL because `printMode.js` does not exist.

- [ ] **Step 3: Implement the minimal policy Module**

```js
export const PRINT_MODE = Object.freeze({
  NATIVE: "native",
  IMAGE: "image"
});

export const getTemplatePrintOption = (editorData = {}) =>
  editorData?.options?.print || editorData?.option?.print;

export const resolveTemplatePrintMode = (canvasOptions = {}, printOption) => {
  const configuredMode = printOption?.mode || canvasOptions?.print?.mode;
  if (configuredMode === PRINT_MODE.NATIVE || configuredMode === PRINT_MODE.IMAGE) {
    return configuredMode;
  }
  return canvasOptions?.paperDirection === "horizontal"
    ? PRINT_MODE.IMAGE
    : PRINT_MODE.NATIVE;
};

export const shouldUseBookletLayout = (canvasOptions = {}, printOption) =>
  canvasOptions?.paperDirection === "horizontal" &&
  resolveTemplatePrintMode(canvasOptions, printOption) !== PRINT_MODE.NATIVE;

export const resolveNativePrintOrientation = (canvasOptions = {}) =>
  canvasOptions?.paperDirection === "horizontal" ? "landscape" : "portrait";
```

- [ ] **Step 4: Run the policy test and verify GREEN**

Run: `node --test tests/components/templatePrint/printMode.test.js`

Expected: all policy tests pass.

### Task 2: Preserve Print Metadata and Generate the Correct PDF Layout

**Files:**
- Modify: `src/components/templatePrint/composables/useCanvasRenderer.js`
- Modify: `src/components/templatePrint/composables/reportPdfUpload.js`
- Modify: `tests/components/templatePrint/reportPdfUpload.test.js`

- [ ] **Step 1: Add a failing native horizontal PDF test**

Add a horizontal canvas entry with `printOption: { mode: "native" }` and assert that
`convertImagesToPDF` receives `["raw-page"]`, not a composed A4 portrait image.

```js
assert.deepEqual(converterCalls, [["raw-page"]]);
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```powershell
node --test --test-name-pattern="native horizontal" tests/components/templatePrint/reportPdfUpload.test.js
```

Expected: FAIL because horizontal pages are always composed into booklet images.

- [ ] **Step 3: Route PDF generation through the shared policy**

Store metadata in the renderer entry:

```js
canvasInstanceMap.value[itemId] = {
  instance,
  canvas: canvasDiv.querySelector("canvas"),
  templateId,
  printOption: getTemplatePrintOption(finalEditorData)
};
```

Use it during upload:

```js
const { instance, printOption } = canvasInstanceMap[id] || {};
const reportImages = shouldUseBookletLayout(canvasOptions, printOption)
  ? await composeTopHalfA4Images(base64Images)
  : base64Images;
```

- [ ] **Step 4: Run report PDF tests and verify GREEN**

Run: `node --test tests/components/templatePrint/reportPdfUpload.test.js`

Expected: native horizontal and legacy booklet tests both pass.

### Task 3: Synchronize a32 Native Browser Printing

**Files:**
- Modify: `tests/components/templatePrint/printBookletLayout.test.js`
- Modify: `src/components/templatePrint/composables/usePrinter.js`

- [ ] **Step 1: Replace the old vertical executePrint assertion with a failing iframe test**

The test must assert:

```js
assert.equal(nativeCommandPrintCount, 0);
assert.deepEqual(pageScaleCalls, [1, 2]);
assert.equal(writtenHtml[0].includes("@page { size: portrait; margin: 0; }"), true);
assert.equal(writtenHtml[0].includes("object-fit: contain"), true);
assert.equal(printed, true);
```

- [ ] **Step 2: Add a failing explicit native horizontal test**

Pass `printOption: { mode: "native" }` in the canvas map entry and assert landscape CSS,
raw image output, restored scale, and no booklet canvas composition.

- [ ] **Step 3: Run focused tests and verify RED**

Run:

```powershell
node --test --test-name-pattern="native" tests/components/templatePrint/printBookletLayout.test.js
```

Expected: FAIL because current native templates still call `command.executePrint()` and all horizontal templates use booklet mode.

- [ ] **Step 4: Implement native image iframe printing**

In `usePrinter.js`:

- use `shouldUseBookletLayout(options, printOption)` for branch selection;
- temporarily set scale to 1;
- call `getImage({ pixelRatio: printPixelRatio || 3, mode: "print" })`;
- normalize and validate the image array;
- native mode writes viewport-sized images to a hidden iframe with portrait/landscape `@page`;
- wait for images before `print()`;
- clean up idempotently and restore scale in `finally`;
- preserve the existing delayed `onAfterPrint` behavior.

- [ ] **Step 5: Run printer tests and verify GREEN**

Run: `node --test tests/components/templatePrint/printBookletLayout.test.js`

Expected: native portrait, native landscape, and legacy booklet tests pass.

### Task 4: Verify the Complete Change

- [ ] **Step 1: Run syntax checks**

```powershell
node --check src/components/templatePrint/composables/printMode.js
node --check src/components/templatePrint/composables/reportPdfUpload.js
node --check src/components/templatePrint/composables/usePrinter.js
```

- [ ] **Step 2: Run all templatePrint tests**

```powershell
node --test tests/components/templatePrint/dataSetQueryParams.test.js tests/components/templatePrint/dynamicTableConstants.test.js tests/components/templatePrint/printBookletLayout.test.js tests/components/templatePrint/printMode.test.js tests/components/templatePrint/reportPdfUpload.test.js tests/components/templatePrint/templateColumnPagination.test.js tests/components/templatePrint/templateRowRules.test.js
```

- [ ] **Step 3: Run related ybjy preview tests**

```powershell
node --test tests/views/ybjy/printPreviewReport.test.js tests/views/ybjy/reportGeneration.test.js
```

- [ ] **Step 4: Run Vue type checking without a production build**

```powershell
npx vue-tsc --noEmit
```

- [ ] **Step 5: Verify encoding and diff scope**

```powershell
& "C:\Program Files\Git\usr\bin\file.exe" --mime-encoding src/components/templatePrint/composables/printMode.js src/components/templatePrint/composables/useCanvasRenderer.js src/components/templatePrint/composables/reportPdfUpload.js src/components/templatePrint/composables/usePrinter.js tests/components/templatePrint/printMode.test.js tests/components/templatePrint/reportPdfUpload.test.js tests/components/templatePrint/printBookletLayout.test.js
git diff --check
git status --short
```

Expected: code and Markdown files are UTF-8 or US-ASCII, no whitespace errors, and only approved files are changed.
