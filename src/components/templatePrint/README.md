# Template Print Component

模板打印组件，支持批量打印、PDF 生成、打印记录上传等功能。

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

**使用场景**：
- 从服务器加载模板配置
- 获取业务数据

---

### 2. useDataProcessor.js
**职责**：数据处理相关

**方法**：
- `getValueByPath(dataObj, path)` - 根据路径从对象中获取值
- `getBindingValue(data, dataSourceName, bindingPath)` - 从数据集中获取绑定值
- `setControlValueList(editorInstance, data)` - 设置控件值列表

**使用场景**：
- 数据绑定
- 路径解析
- 控件值设置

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

**使用场景**：
- 模板中的二维码生成
- 条码生成
- 签名图片处理

---

### 4. useCanvasRenderer.js
**职责**：Canvas 渲染相关

**方法**：
- `isDynamicTr(tr)` - 判断表格行是否为动态行
- `dynamicTrAttr(tr)` - 获取动态行属性
- `renderTemplateToContainer(editorData, dataObj, container, ...)` - 渲染模板到容器
- `handleTemplateGroupsRender(params)` - 处理模板分组渲染
- `cleanupInstances()` - 清理所有编辑器实例

**状态**：
- `canvasInstanceMap` - Canvas 实例映射 `{ id: { instance, canvas, templateId } }`

**使用场景**：
- 渲染模板到 Canvas
- 处理动态表格
- 管理多个 Canvas 实例

---

### 5. usePrinter.js
**职责**：浏览器原生打印相关

**方法**：
- `executePrint(canvasInstanceMap, onAfterPrint)` - 执行浏览器原生打印

**特性**：
- 遍历所有 Canvas 实例
- 调用每个实例的 `executePrint()` 方法
- 每个样本触发一次浏览器打印对话框
- 打印完成后批量上传记录

**使用场景**：
- 批量打印（每个样本独立打印）
- 保持原有打印行为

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
  ...
]
```

**使用场景**：
- 打印完成后上传记录
- 保存打印历史

---

## 使用示例

### 基本使用

```vue
<template>
  <DialogTemplatePrint ref="templatePrintRef" />
</template>

<script setup>
import { ref } from 'vue';
import { useTemplatePrint } from '@/hooks/useTemplatePrint';
import DialogTemplatePrint from '@/components/templatePrint/index.vue';

const { templatePrintRef, openTemplatePrint } = useTemplatePrint();

// 单个样本打印
const handlePrint = async () => {
  await openTemplatePrint({
    rowData: {
      id: '123',
      printTemplate: 'template_001',
      microbeIds: ['31', '39', '44']
    },
    model: 'preview'
  });
};

// 批量打印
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

### 数据流程

```
1. Hook 处理行数据
   ↓
2. 转换为 templateGroups: { templateId: [id1, id2, ...] }
   ↓
3. 组件接收 templateGroups
   ↓
4. useTemplateLoader 加载模板和数据
   ↓
5. useCanvasRenderer 渲染到独立容器
   ↓
6. useImageProcessor 处理二维码/条码
   ↓
7. useDataProcessor 绑定数据
   ↓
8. 用户点击打印
   ↓
9. usePrinter 执行浏览器原生打印（每个样本触发一次）
   ↓
10. usePrintRecordUploader 上传记录
```

## 打印方式说明

### 浏览器原生打印（usePrinter）
- **特点**：每个样本触发一次浏览器打印对话框
- **优点**：保持原有打印行为，用户熟悉
- **上传记录**：每个 id 对应独立的图片，确保数据一致性

## 优化说明

### 优化前（~1247 行）
- 单个文件包含所有逻辑
- 代码耦合度高
- 难以维护和测试

### 优化后（~200 行主组件 + 6 个 composables）
- 职责分离，每个 composable 专注一个功能
- 代码复用性高
- 易于测试和维护
- 符合 Vue 3 Composition API 最佳实践

## 注意事项

1. **纸张尺寸**：PDF 纸张尺寸自动从第一个 Canvas 实例获取
2. **打印记录**：每个 id 对应独立的图片，确保数据一致性
3. **错误处理**：每个 composable 都有完善的错误处理
4. **性能优化**：使用 Promise.all 并发处理多个实例

## 依赖

- `@hufe921/canvas-editor` - Canvas 编辑器
- `jspdf` - PDF 生成
- `jsbarcode` - 条码生成
- `qrious` - 二维码生成
- `lodash-es` - 工具函数
- `axios` - HTTP 请求
- `element-plus` - UI 组件

## 维护建议

1. 新增功能时，优先考虑创建新的 composable
2. 保持每个 composable 的职责单一
3. 添加完善的注释和类型说明
4. 编写单元测试（推荐使用 Vitest）
