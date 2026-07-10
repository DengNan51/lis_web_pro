# templatePrint Pagination Image Fields Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将上游提交 `ebac9704` 的指定图片字段分页判定和图片空值语义同步到拆分后的 `templatePrint`。

**Architecture:** 保持现有职责边界：纯图片分页规则集中在 `templateRowRules.js`，模板流程只在 `useCanvasRenderer.js` 传递已解析的 `imageRule`。通过 Node 内置测试运行器覆盖配置筛选、兼容回退、空值哨兵和分页行数，不新增 composable 或 UI。

**Tech Stack:** Vue 3 Composition API、JavaScript ES Modules、Node.js `node:test`、`@hufe921/canvas-editor`

---

## File Map

- Modify: `tests/components/templatePrint/templateRowRules.test.js` - 新行为的回归测试和动态图片测试工厂。
- Modify: `src/components/templatePrint/composables/templateRowRules.js` - 图片字段规范化、筛选、空值判定与分页状态。
- Modify: `src/components/templatePrint/composables/useCanvasRenderer.js` - 原模板和切换模板的 `imageRule` 参数传递。
- Verify: `docs/superpowers/specs/2026-07-10-template-print-pagination-image-fields-design.md` - 已批准的行为边界和验收标准。

### Task 1: Add Failing Pagination Image Rule Tests

**Files:**
- Modify: `tests/components/templatePrint/templateRowRules.test.js`
- Test: `tests/components/templatePrint/templateRowRules.test.js`

- [ ] **Step 1: Verify the existing test baseline**

Run:

```powershell
node --test tests/components/templatePrint/templateRowRules.test.js
```

Expected: 6 tests pass, 0 tests fail.

- [ ] **Step 2: Add a focused dataset-image factory**

Add after the existing `getBindingValue` helper:

```javascript
const createDatasetImage = (bindingPath, dataSourceName = "report") => ({
  type: "image",
  extension: {
    extend: {
      bindAttr: {
        dataSourceName,
        bindingPath
      },
      imageOption: {
        imageType: "dataset"
      }
    }
  }
});
```

- [ ] **Step 3: Add tests for configured field filtering and sentinel values**

Append these tests:

```javascript
test("dataset image state only uses configured pagination image fields", () => {
  const templateData = {
    main: [
      createDatasetImage("nested.primaryImage"),
      createDatasetImage("secondaryImage")
    ]
  };
  const dataObj = {
    report: [{
      nested: { primaryImage: " undefined " },
      secondaryImage: "data:image/png;base64,secondary"
    }]
  };

  const state = getDatasetImageDataState(templateData, dataObj, {
    paginationImageFields: [" primaryImage ", "primaryImage"]
  });

  assert.equal(state.usesPaginationImageFields, true);
  assert.deepEqual(state.configuredFields, ["primaryImage"]);
  assert.equal(state.hasImageData, false);
  assert.deepEqual(state.includedBindings.map((item) => item.bindingPath), ["nested.primaryImage"]);
  assert.deepEqual(state.ignoredBindings.map((item) => item.bindingPath), ["secondaryImage"]);
  assert.equal(getEffectiveGroupLine({ groupLine: 10 }, state), 18);
});

test("pagination image field string matches a full binding path", () => {
  const templateData = {
    main: [
      createDatasetImage("nested.primaryImage"),
      createDatasetImage("secondaryImage")
    ]
  };
  const dataObj = {
    report: [{
      nested: { primaryImage: "data:image/png;base64,primary" },
      secondaryImage: ""
    }]
  };

  const state = getDatasetImageDataState(templateData, dataObj, {
    paginationImageFields: " nested.primaryImage, nested.primaryImage "
  });

  assert.deepEqual(state.configuredFields, ["nested.primaryImage"]);
  assert.equal(state.hasImageData, true);
  assert.deepEqual(state.presentBindings.map((item) => item.bindingPath), ["nested.primaryImage"]);
  assert.equal(getEffectiveGroupLine({ groupLine: 10 }, state), 12);
});

test("configured pagination image fields without a matching binding use no-image mode", () => {
  const templateData = {
    main: [createDatasetImage("otherImage")]
  };
  const dataObj = {
    report: [{ otherImage: "data:image/png;base64,other" }]
  };

  const state = getDatasetImageDataState(templateData, dataObj, {
    paginationImageFields: ["primaryImage"]
  });

  assert.equal(state.hasImageBinding, true);
  assert.equal(state.hasImageData, false);
  assert.deepEqual(state.includedBindings, []);
  assert.deepEqual(state.ignoredBindings.map((item) => item.bindingPath), ["otherImage"]);
  assert.equal(getEffectiveGroupLine({ groupLine: 10 }, state), 18);
});

test("explicit pagination image mode uses no-image rows without a matched binding", () => {
  assert.equal(getEffectiveGroupLine({ groupLine: 10 }, {
    usesPaginationImageFields: true,
    hasImageBinding: false,
    hasImageData: false
  }), 18);
});

test("image null sentinels count as missing data", () => {
  const templateData = {
    main: [createDatasetImage("signatureImage")]
  };
  const dataObj = {
    report: [{ signatureImage: " Undefined " }]
  };

  assert.equal(hasMissingDatasetImageData(templateData, dataObj, getBindingValue), true);
});

test("image null sentinels are collapsed from template content", () => {
  const templateData = {
    main: [
      createDatasetImage("signatureImage"),
      { type: "text", value: "Keep" }
    ]
  };
  const dataObj = {
    report: [{ signatureImage: " NULL " }]
  };

  collapseMissingDatasetImages(templateData, dataObj);
  assert.deepEqual(templateData.main, [{ type: "text", value: "Keep" }]);
});
```

- [ ] **Step 4: Run the tests and verify the new assertions fail**

Run:

```powershell
node --test tests/components/templatePrint/templateRowRules.test.js
```

Expected: the existing 6 tests pass and the new tests fail because `paginationImageFields`, `usesPaginationImageFields`, and image string sentinels are not implemented yet.

### Task 2: Implement Pagination Image Filtering and Empty-Image Semantics

**Files:**
- Modify: `src/components/templatePrint/composables/templateRowRules.js`
- Test: `tests/components/templatePrint/templateRowRules.test.js`

- [ ] **Step 1: Make explicit pagination-image mode select the row strategy**

Replace `getImageGroupLineMode` with:

```javascript
const getImageGroupLineMode = (imageState = {}) => {
  if (imageState.usesPaginationImageFields) {
    return imageState.hasImageData ? 'withImage' : 'withoutImage';
  }
  return imageState.hasImageBinding && !imageState.hasImageData ? 'withoutImage' : 'withImage';
};
```

- [ ] **Step 2: Add an image-specific empty-value helper**

Add immediately after `isEmptyBindingValue`:

```javascript
const isEmptyImageBindingValue = (value) => {
  if (isEmptyBindingValue(value)) {
    return true;
  }
  if (typeof value !== 'string') {
    return false;
  }

  const normalizedValue = value.trim().toLowerCase();
  return normalizedValue === 'null' || normalizedValue === 'undefined';
};
```

- [ ] **Step 3: Add pagination-field normalization and filtering helpers**

Add after `collectDatasetImageBindings`:

```javascript
const normalizePaginationImageFields = (imageRule = {}) => {
  const fields = imageRule?.paginationImageFields;

  if (Array.isArray(fields)) {
    return [...new Set(fields.map((field) => String(field).trim()).filter(Boolean))];
  }

  if (typeof fields === 'string') {
    return [...new Set(fields.split(',').map((field) => field.trim()).filter(Boolean))];
  }

  return [];
};

const getBindingPathLastField = (bindingPath) => {
  const path = String(bindingPath || '').trim();
  const parts = path.split('.').filter(Boolean);
  return parts.length > 0 ? parts[parts.length - 1] : path;
};

const matchesPaginationImageField = (binding, fieldSet) => {
  const bindingPath = String(binding?.bindingPath || '').trim();
  return fieldSet.has(bindingPath) || fieldSet.has(getBindingPathLastField(bindingPath));
};

const createPaginationImageFieldSet = (configuredFields) => {
  const fieldSet = new Set();
  configuredFields.forEach((field) => {
    fieldSet.add(field);
    fieldSet.add(getBindingPathLastField(field));
  });
  return fieldSet;
};

const filterPaginationImageBindings = (imageBindings, imageRule = {}) => {
  const configuredFields = normalizePaginationImageFields(imageRule);
  const usesPaginationImageFields = configuredFields.length > 0;

  if (!usesPaginationImageFields) {
    return {
      configuredFields,
      usesPaginationImageFields,
      includedBindings: imageBindings,
      ignoredBindings: []
    };
  }

  const fieldSet = createPaginationImageFieldSet(configuredFields);
  const includedBindings = [];
  const ignoredBindings = [];

  imageBindings.forEach((binding) => {
    if (matchesPaginationImageField(binding, fieldSet)) {
      includedBindings.push(binding);
    } else {
      ignoredBindings.push(binding);
    }
  });

  return {
    configuredFields,
    usesPaginationImageFields,
    includedBindings,
    ignoredBindings
  };
};
```

- [ ] **Step 4: Replace `getDatasetImageDataState` with the filtered-state implementation**

```javascript
export const getDatasetImageDataState = (tplData, dataObj, imageRule = {}) => {
  const allImageBindings = collectDatasetImageBindings(tplData);
  const {
    configuredFields,
    usesPaginationImageFields,
    includedBindings,
    ignoredBindings
  } = filterPaginationImageBindings(allImageBindings, imageRule);
  const imageBindings = includedBindings;

  if (usesPaginationImageFields) {
    console.log('[pagination-image] configuredFields:', configuredFields);
    console.log('[pagination-image] includedBindings:', includedBindings);
    console.log('[pagination-image] ignoredBindings:', ignoredBindings);
  }

  if (imageBindings.length === 0) {
    console.log(usesPaginationImageFields
      ? '[imageRule] 未检测到参与分页判定的动态图片绑定'
      : '[imageRule] 未检测到动态图片绑定');
    console.log('[pagination-image] hasImageData:', false);
    return {
      hasImageBinding: usesPaginationImageFields,
      hasImageData: false,
      presentBindings: [],
      missingBindings: [],
      configuredFields,
      includedBindings,
      ignoredBindings,
      usesPaginationImageFields
    };
  }

  const bindingStates = imageBindings.map(({ dataSourceName, bindingPath }) => {
    const values = getImageBindingValues(dataObj, dataSourceName, bindingPath);
    const hasData = values.some((value) => !isEmptyImageBindingValue(value));

    return {
      dataSourceName,
      bindingPath,
      hasData
    };
  });

  const presentBindings = bindingStates.filter((item) => item.hasData);
  const missingBindings = bindingStates.filter((item) => !item.hasData);
  const hasImageData = presentBindings.length > 0;
  console.log('[pagination-image] hasImageData:', hasImageData);

  console.log('[imageRule] 动态图片数据状态:', {
    hasImageData,
    presentBindings,
    missingBindings,
    configuredFields,
    ignoredBindings,
    usesPaginationImageFields
  });

  return {
    hasImageBinding: true,
    hasImageData,
    presentBindings,
    missingBindings,
    configuredFields,
    includedBindings,
    ignoredBindings,
    usesPaginationImageFields
  };
};
```

- [ ] **Step 5: Apply image-specific empty semantics consistently**

In `isMissingDatasetImageElement`, replace the predicate with:

```javascript
  return !values.some((value) => !isEmptyImageBindingValue(value));
```

In `hasMissingDatasetImageData`, replace the filter return with:

```javascript
    return isEmptyImageBindingValue(value);
```

- [ ] **Step 6: Run the focused tests**

Run:

```powershell
node --test tests/components/templatePrint/templateRowRules.test.js
```

Expected: 12 tests pass, 0 tests fail.

### Task 3: Wire Resolved Image Rules into Both Render Paths

**Files:**
- Modify: `src/components/templatePrint/composables/useCanvasRenderer.js:862`
- Modify: `src/components/templatePrint/composables/useCanvasRenderer.js:916`

- [ ] **Step 1: Pass the original template image rule**

Replace the original-template call with:

```javascript
const imageDataState = getDatasetImageDataState(
  editorData.data,
  dataObj,
  parsedMaxRowsConfig?.imageRule
);
```

- [ ] **Step 2: Pass the resolved switch-template image rule**

Replace the switch-template call with:

```javascript
const switchImageDataState = getDatasetImageDataState(
  finalEditorData.data,
  dataObj,
  switchTemplateMaxRowsConfig?.imageRule
);
```

- [ ] **Step 3: Verify both call sites precisely**

Run:

```powershell
rg --color=never -n --context 4 'getDatasetImageDataState' src/components/templatePrint/composables/useCanvasRenderer.js
```

Expected: both runtime calls have three arguments and use the configuration resolved for that render path.

### Task 4: Verify the Complete Change

**Files:**
- Verify: `src/components/templatePrint/composables/templateRowRules.js`
- Verify: `src/components/templatePrint/composables/useCanvasRenderer.js`
- Verify: `tests/components/templatePrint/templateRowRules.test.js`

- [ ] **Step 1: Run syntax checks**

```powershell
node --check src/components/templatePrint/composables/templateRowRules.js
node --check src/components/templatePrint/composables/useCanvasRenderer.js
```

Expected: both commands exit with code 0 and no output.

- [ ] **Step 2: Run all templatePrint unit tests**

```powershell
node --test tests/components/templatePrint/dataSetQueryParams.test.js tests/components/templatePrint/dynamicTableConstants.test.js tests/components/templatePrint/printBookletLayout.test.js tests/components/templatePrint/reportPdfUpload.test.js tests/components/templatePrint/templateColumnPagination.test.js tests/components/templatePrint/templateRowRules.test.js
```

Expected: all tests pass with 0 failures.

- [ ] **Step 3: Run Vue type checking**

```powershell
npm run type-check
```

Expected: command exits with code 0. If unrelated existing diagnostics prevent a clean result, record the exact diagnostics and keep the focused test and syntax evidence separate.

- [ ] **Step 4: Check formatting and scope**

```powershell
git diff --check
git status --short
```

Expected: no whitespace errors; only the plan, two runtime files, and one test file are changed after the already committed design document.

- [ ] **Step 5: Commit the implementation**

```powershell
git add docs/superpowers/plans/2026-07-10-template-print-pagination-image-fields.md tests/components/templatePrint/templateRowRules.test.js src/components/templatePrint/composables/templateRowRules.js src/components/templatePrint/composables/useCanvasRenderer.js
git commit -m "fix: 同步模板打印分页图片字段规则"
```

Expected: one implementation commit containing only the plan and approved code/test changes.

Production build commands are intentionally excluded under the repository no-build policy.
