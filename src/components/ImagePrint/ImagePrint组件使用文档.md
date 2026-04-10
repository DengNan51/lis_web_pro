# ImagePrint 图片/PDF 打印预览组件使用文档

## 组件简介

`ImagePrint` 是一个支持图片和 PDF 打印预览的 Vue 3 组件，通过 iframe 隔离打印环境，支持多图片分页打印和多 PDF 自动合并预览。

## 功能特性

### 图片功能
- ✅ 支持多张图片批量打印
- ✅ 每张图片自动分页（一页一图）
- ✅ 使用 iframe 隔离，避免父级样式干扰
- ✅ 自动等待图片加载完成
- ✅ A4 纸张尺寸适配
- ✅ 图片自适应居中显示
- ✅ 支持图片预览弹窗

### PDF 功能
- ✅ 支持单个 PDF 预览
- ✅ 支持多个 PDF 自动合并为单个文件
- ✅ 合并后的 PDF 在单个 iframe 中展示
- ✅ 自动生成临时 Blob URL
- ✅ 弹窗关闭时自动清理内存
- ✅ 支持跨域 PDF 加载

## 安装使用

### 1. 引入组件

```vue
<template>
  <div>
    <!-- 图片/PDF 打印预览组件 -->
    <ImagePrint ref="imagePrintRef" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import ImagePrint from '@/components/ImagePrint/index.vue';

const imagePrintRef = ref();
</script>
```

## API 说明

### 方法

| 方法名 | 说明 | 参数 | 返回值 |
|--------|------|------|--------|
| print | 打印图片 | imageUrls: string[], title?: string | Promise\<void\> |
| preview | 预览图片 | imageUrls: string[], title?: string | void |
| printPdf | 打印/预览 PDF（支持批量，自动合并） | pdfUrls: string[], title?: string | Promise\<void\> |
| previewPdf | 预览单个 PDF | pdfUrl: string, title?: string | Promise\<void\> |

### 参数说明

#### print(imageUrls, title?)
- **imageUrls**: `string[]` - 必填，图片 URL 数组
- **title**: `string` - 可选，弹窗标题（仅用于日志）

#### preview(imageUrls, title?)
- **imageUrls**: `string[]` - 必填，图片 URL 数组
- **title**: `string` - 可选，预览弹窗标题，默认"报告预览"

#### printPdf(pdfUrls, title?)
- **pdfUrls**: `string[]` - 必填，PDF URL 数组
- **title**: `string` - 可选，预览弹窗标题，默认"报告预览"
- **说明**: 如果传入多个 PDF，会自动合并为单个 PDF 后展示

#### previewPdf(pdfUrl, title?)
- **pdfUrl**: `string` - 必填，单个 PDF URL
- **title**: `string` - 可选，预览弹窗标题，默认"报告预览"

## 完整示例

### 图片打印

```vue
<template>
  <div>
    <el-button @click="handlePrintImages">打印图片</el-button>
    <ImagePrint ref="imagePrintRef" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import ImagePrint from '@/components/ImagePrint/index.vue';

const imagePrintRef = ref();

const handlePrintImages = () => {
  const images = [
    'https://example.com/image1.jpg',
    'https://example.com/image2.jpg'
  ];
  
  imagePrintRef.value?.print(images);
};
</script>
```

### 图片预览

```vue
<template>
  <div>
    <el-button @click="handlePreviewImages">预览图片</el-button>
    <ImagePrint ref="imagePrintRef" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import ImagePrint from '@/components/ImagePrint/index.vue';

const imagePrintRef = ref();

const handlePreviewImages = () => {
  const images = [
    'https://example.com/image1.jpg',
    'https://example.com/image2.jpg'
  ];
  
  imagePrintRef.value?.preview(images, '检验报告预览');
};
</script>
```

### 单个 PDF 预览

```vue
<template>
  <div>
    <el-button @click="handlePreviewPdf">预览 PDF</el-button>
    <ImagePrint ref="imagePrintRef" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import ImagePrint from '@/components/ImagePrint/index.vue';

const imagePrintRef = ref();

const handlePreviewPdf = () => {
  const pdfUrl = 'https://example.com/report.pdf';
  imagePrintRef.value?.previewPdf(pdfUrl, '检验报告');
};
</script>
```

### 多个 PDF 批量预览（自动合并）

```vue
<template>
  <div>
    <el-button @click="handlePrintMultiplePdfs">批量预览 PDF</el-button>
    <ImagePrint ref="imagePrintRef" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import ImagePrint from '@/components/ImagePrint/index.vue';

const imagePrintRef = ref();

const handlePrintMultiplePdfs = () => {
  const pdfUrls = [
    'https://example.com/report1.pdf',
    'https://example.com/report2.pdf',
    'https://example.com/report3.pdf'
  ];
  
  // 多个 PDF 会自动合并为单个文件展示
  imagePrintRef.value?.printPdf(pdfUrls, '批量报告');
};
</script>
```

### 结合表格选中数据

```vue
<template>
  <div>
    <!-- 表格 -->
    <el-table 
      :data="tableData" 
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" />
      <el-table-column prop="name" label="名称" />
      <el-table-column prop="type" label="类型" />
    </el-table>
    
    <!-- 操作按钮 -->
    <el-button 
      type="primary" 
      @click="handlePrintSelected"
      :disabled="!selectedRows.length"
    >
      打印选中
    </el-button>
    
    <!-- 打印预览组件 -->
    <ImagePrint ref="imagePrintRef" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import ImagePrint from '@/components/ImagePrint/index.vue';

const imagePrintRef = ref();
const selectedRows = ref([]);
const tableData = ref([
  { id: 1, name: '报告1', type: 'image', url: 'http://example.com/1.jpg' },
  { id: 2, name: '报告2', type: 'pdf', url: 'http://example.com/2.pdf' },
  { id: 3, name: '报告3', type: 'pdf', url: 'http://example.com/3.pdf' }
]);

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

const handlePrintSelected = () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请选择要打印的数据');
    return;
  }
  
  // 分离图片和 PDF
  const images = selectedRows.value
    .filter(row => row.type === 'image')
    .map(row => row.url);
  
  const pdfs = selectedRows.value
    .filter(row => row.type === 'pdf')
    .map(row => row.url);
  
  // 打印图片
  if (images.length > 0) {
    imagePrintRef.value?.print(images);
  }
  
  // 打印 PDF（自动合并）
  if (pdfs.length > 0) {
    imagePrintRef.value?.printPdf(pdfs, '批量报告');
  }
};
</script>
```

## 技术实现

### 图片打印原理
1. 创建隐藏的 iframe
2. 在 iframe 中构建 HTML 页面，每张图片独立成页
3. 等待所有图片加载完成
4. 调用浏览器打印功能
5. 打印完成后自动清理 iframe

### PDF 合并原理
1. 使用 `pdf-lib` 库创建新的 PDF 文档
2. 逐个加载远程 PDF 文件
3. 将所有页面复制到新 PDF 中
4. 生成 Blob URL 供 iframe 展示
5. 弹窗关闭时自动清理 Blob URL

### 依赖说明
- `pdf-lib`: PDF 合并功能
- `Element Plus`: UI 组件库
- `Vue 3`: 框架

## 注意事项

### 1. PDF 跨域问题
组件会通过 `fetch` 加载 PDF 并转为 Blob URL，可以解决大部分跨域问题。如果仍有问题，需要服务器配置 CORS：

```
Access-Control-Allow-Origin: *
```

### 2. 图片加载失败
组件会自动等待图片加载，但如果图片加载失败，打印预览中会显示空白。建议：
- 打印前验证图片 URL 有效性
- 使用 try-catch 捕获错误

```javascript
const handlePrint = async () => {
  try {
    await imagePrintRef.value?.print(imageUrls);
  } catch (error) {
    console.error('打印失败:', error);
    ElMessage.error('打印失败，请检查图片是否可访问');
  }
};
```

### 3. PDF 合并性能
- 单次合并建议不超过 20 个 PDF
- 大文件合并可能需要较长时间
- 合并过程中会显示加载状态

### 4. 内存管理
- 组件会自动清理 Blob URL，避免内存泄漏
- 弹窗关闭时会释放所有资源
- 打印 iframe 会在 60 秒后自动清理

### 5. 浏览器兼容性
- Chrome/Edge: ✅ 完全支持
- Firefox: ✅ 完全支持
- Safari: ✅ 完全支持
- IE11: ❌ 不支持（建议使用现代浏览器）

### 6. 打印样式
- 图片默认使用 A4 纸张尺寸（210mm × 297mm）
- 图片自动居中并适应页面
- 每张图片独立成页
- PDF 保持原始页面尺寸

## 常见问题

### Q1: 多个 PDF 如何展示？
**A**: 组件会自动将多个 PDF 合并为单个文件，然后在一个 iframe 中展示。用户可以在 PDF 查看器中滚动查看所有页面。

### Q2: PDF 合并失败怎么办？
**A**: 如果合并失败，组件会降级显示第一个 PDF。可以在控制台查看错误信息。

### Q3: 如何自定义弹窗样式？
**A**: 可以通过全局样式覆盖：

```css
.image-print-preview-dialog {
  /* 自定义图片预览弹窗样式 */
}

.pdf-print-preview-dialog {
  /* 自定义 PDF 预览弹窗样式 */
}
```

### Q4: 打印时图片模糊？
**A**: 这通常是图片分辨率问题，建议：
- 使用高分辨率图片（至少 1200×1600 像素）
- 在浏览器打印设置中选择"高质量"

### Q5: PDF 预览加载慢？
**A**: 可能原因：
- PDF 文件过大
- 网络速度慢
- 合并多个 PDF 需要时间

建议：
- 优化 PDF 文件大小
- 减少单次合并的 PDF 数量
- 添加加载提示

## 更新日志

### v2.0.0 (2025-04-10)
- ✨ 新增 PDF 批量合并功能
- ✨ 多个 PDF 自动合并为单个文件展示
- ✨ 使用 `pdf-lib` 实现 PDF 合并
- 🐛 移除未使用的 `fetchPdfBlobUrl` 函数
- 📝 优化代码注释和文档
- 🎨 简化代码结构，提升可维护性

### v1.1.0 (2025-03-17)
- 🐛 修复多图片打印预览只显示第一张的问题
- ✨ 优化打印样式，使用 A4 纸张尺寸
- ✨ 图片自动居中并适应页面
- 📝 完善使用文档

### v1.0.0
- 🎉 初始版本发布
- ✨ 支持多图片分页打印
- ✨ 使用 iframe 隔离打印环境

## 技术支持

如有问题或建议，请联系开发团队。
