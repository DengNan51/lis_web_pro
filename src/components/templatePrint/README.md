# Template Print Component

模板打印组件，支持批量打印、打印记录上传、**静默打印**等功能。

## 目录结构

```
src/components/templatePrint/
├── index.vue                    # 主组件
├── index_backup.vue             # 备份文件（优化前）
├── composables/                 # Composables 目录
│   ├── index.js                 # 统一导出
│   ├── useTemplateLoader.js     # 模板加载
│   ├── useDataProcessor.js      # 数据处理
│   ├── useImageProcessor.js     # 图片处理（二维码、条码、签名）
│   ├── useCanvasRenderer.js     # Canvas 渲染
│   ├── usePrinter.js            # 浏览器原生打印
│   └── usePrintRecordUploader.js # 打印记录上传
└── README.md                    # 本文档
```

## Composables 说明

### 1. useTemplateLoader.js
**职责**：模板加载相关

**方法**：
- `getTplTemplate(templateId, baseUrl, token)` - 获取模板数据
- `getDataSetData(baseUrl, projectCode, dataSetId, params, token)` - 获取数据集数据

---

### 2. useDataProcessor.js
**职责**：数据处理相关

**方法**：
- `getValueByPath(dataObj, path)` - 根据路径从对象中获取值
- `getBindingValue(data, dataSourceName, bindingPath)` - 从数据集中获取绑定值
- `setControlValueList(editorInstance, data)` - 设置控件值列表

---

### 3. useImageProcessor.js
**职责**：图片处理（二维码、条码、签名）

**方法**：
- `traverse(value, callback, dataObj, fromDatasourceFlag)` - 遍历对象树
- `replaceImage(orgData, dataObj, fromDataSourceFlag, getBindingValue, getValueByPath)` - 替换图片

**支持的图片类型**：
- `signature` - 签名图片（Base64 或 URL）
- `barcode` - 条码（使用 JsBarcode）
- `qrcode` - 二维码（使用 QRious）

---

### 4. useCanvasRenderer.js
**职责**：Canvas 渲染相关

**方法**：
- `renderTemplateToContainer(editorData, dataObj, container, ...)` - 渲染模板到容器
- `handleTemplateGroupsRender(params)` - 处理模板分组渲染
- `cleanupInstances()` - 清理所有编辑器实例

**状态**：
- `canvasInstanceMap` - Canvas 实例映射 `{ id: { instance, canvas, templateId } }`

---

### 5. usePrinter.js
**职责**：浏览器原生打印相关

**方法**：
- `executePrint(canvasInstanceMap, onAfterPrint)` - 执行浏览器原生打印

**特性**：
- 遍历所有 Canvas 实例，调用每个实例的 `executePrint()` 方法
- 打印完成后延迟 1s 批量上传记录

---

### 6. usePrintRecordUploader.js
**职责**：打印记录上传相关

**方法**：
- `uploadPrintRecords(canvasInstanceMap)` - 批量上传打印记录

**上传格式**：
```javascript
[
  { id: '31', content: 'base64...', contentType: 'png' },
  { id: '39', content: 'base64...', contentType: 'png' },
]
```

**接口**：`POST /labReport/uploadReport`

---

## 使用示例

### 基本使用（弹窗模式）

```vue
<template>
  <DialogTemplatePrint ref="templatePrintRef" />
</template>

<script setup>
import { useTemplatePrint } from '@/hooks/useTemplatePrint';
import DialogTemplatePrint from '@/components/templatePrint/index.vue';

const { templatePrintRef, openTemplatePrint } = useTemplatePrint();

// 单个样本打印 - 显示弹窗
const handlePrint = async () => {
  await openTemplatePrint({
    rowData: { id: '123', printTemplate: 'template_001', microbeIds: ['31', '39'] },
    model: 'preview'
  });
};

// 批量打印 - 显示弹窗
const handleBatchPrint = async () => {
  await openTemplatePrint({
    rowData: [
      { id: '123', printTemplate: 'template_001', microbeIds: ['31', '39'] },
      { id: '456', printTemplate: 'template_002', microbeIds: ['44', '40'] }
    ],
    model: 'preview'
  });
};
</script>
```

### 静默打印模式

> **静默模式**：不弹出预览窗口，在后台渲染内容后自动执行打印或上传，用户无感知。

```javascript
// 模式1：静默渲染 + 自动调起浏览器打印对话框
await openTemplatePrint({
  rowData: selectedRows,
  silent: true,
  silentAction: 'print'   // 默认值，可省略
});

// 模式2：静默渲染 + 只截图上传接口（不弹打印对话框）
await openTemplatePrint({
  rowData: selectedRows,
  silent: true,
  silentAction: 'upload'
});
```

---

## openTemplatePrint 参数说明

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `rowData` | `Object \| Array` | — | **必填**，单个行对象或行对象数组 |
| `templateField` | `String` | `'printTemplate'` | 模板 ID 字段名 |
| `idField` | `String` | `'microbeIds'` | 样本 ID 字段名，缺失时回退到 `id` 字段 |
| `model` | `String` | `'print'` | Canvas 模式：`'print'` / `'preview'` |
| `needBeforeAction` | `Boolean` | `false` | 是否执行前置接口 |
| `showLoading` | `Boolean` | `true` | 是否显示全局 loading（静默模式自动忽略） |
| `loadingText` | `String` | `'正在加载打印预览...'` | loading 提示文本 |
| `title` | `String` | `'打印预览'` | 弹窗标题（仅弹窗模式有效） |
| `showPrintBtn` | `Boolean` | `true` | 是否显示打印按钮（仅弹窗模式有效） |
| `silent` | `Boolean` | `false` | **是否静默模式**（不显示弹窗） |
| `silentAction` | `String` | `'print'` | **静默行为**：`'print'` 调起浏览器打印 / `'upload'` 只截图上传 |

---

## 数据流程

### 弹窗模式（silent: false）

```
用户触发 openTemplatePrint
  ↓ 显示全局 loading
  ↓ 行数据按模板分组：{ templateId: [id1, id2, ...] }
  ↓ 获取打印配置（token、serverUrl）
  ↓ 组件 open() 弹出弹窗
  ↓ Canvas 渲染模板（useCanvasRenderer）
  ↓ 用户点击「打印」按钮
  ↓ usePrinter 调起浏览器打印
  ↓ usePrintRecordUploader 上传截图记录
```

### 静默模式 silentAction: 'print'

```
用户触发 openTemplatePrint({ silent: true, silentAction: 'print' })
  ↓ 不显示全局 loading
  ↓ 行数据按模板分组
  ↓ 获取打印配置
  ↓ 组件渲染容器隐藏在 left: -9999px（Canvas 可正常绘制）
  ↓ Canvas 渲染模板完成
  ↓ 自动调起浏览器打印对话框
  ↓ usePrintRecordUploader 上传截图记录
  ↓ 容器自动销毁
```

### 静默模式 silentAction: 'upload'

```
用户触发 openTemplatePrint({ silent: true, silentAction: 'upload' })
  ↓ 不显示全局 loading
  ↓ 行数据按模板分组
  ↓ 获取打印配置
  ↓ 组件渲染容器隐藏在 left: -9999px（Canvas 可正常绘制）
  ↓ Canvas 渲染模板完成
  ↓ 直接截图（不弹打印对话框）
  ↓ POST /labReport/uploadReport 上传图片
  ↓ 容器自动销毁
```

---

## 静默容器样式说明

```scss
// ✅ 正确做法：移出视口但保持 DOM 完整，Canvas 可正常渲染
.silent-print-container {
  position: fixed;
  left: -9999px;
  opacity: 0;
}

// ❌ 错误做法：以下写法会导致 Canvas 尺寸为 0，截图空白
// visibility: hidden;
// display: none;
```

---

## 注意事项

1. **模板 ref 必须挂载**：使用前必须在模板中放置 `<DialogTemplatePrint ref="templatePrintRef" />`，并确保 ref 与 hook 的 `templatePrintRef` 绑定
2. **打印记录**：每个 id 对应独立的图片记录，确保数据一致性
3. **并发保护**：组件内部有 `isLoading` 守卫，渲染期间重复调用会被忽略
4. **资源清理**：静默模式完成或出错后均会自动调用 `cleanupEditor`，释放 Canvas 实例

---

## 依赖

- `@hufe921/canvas-editor` - Canvas 编辑器
- `jsbarcode` - 条码生成
- `qrious` - 二维码生成
- `element-plus` - UI 组件

---

## 维护建议

1. 新增功能时，优先考虑创建新的 composable
2. 保持每个 composable 的职责单一
3. 添加完善的注释和类型说明
