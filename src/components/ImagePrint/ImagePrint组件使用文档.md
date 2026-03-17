# ImagePrint 图片打印组件使用文档

## 组件简介

`ImagePrint` 是一个支持多图片分页打印的 Vue 3 组件，通过 iframe 隔离打印环境，确保每张图片独立成页，避免父级样式干扰。

## 功能特性

- ✅ 支持多张图片批量打印
- ✅ 每张图片自动分页（一页一图）
- ✅ 使用 iframe 隔离，避免父级 overflow 截断
- ✅ 自动等待图片加载完成
- ✅ A4 纸张尺寸适配
- ✅ 图片自适应居中显示

## 安装使用

### 1. 引入组件

```vue
<template>
  <div>
    <!-- 其他内容 -->
    
    <!-- 图片打印组件 -->
    <ImagePrint ref="imagePrintRef" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import ImagePrint from '@/components/ImagePrint/index.vue';

const imagePrintRef = ref();
</script>
```

### 2. 调用打印方法

```javascript
// 准备图片URL数组
const imageUrls = [
  'http://example.com/image1.png',
  'http://example.com/image2.jpg',
  'http://example.com/image3.png'
];

// 调用打印
imagePrintRef.value?.print(imageUrls);
```

## 完整示例

### 基础用法

```vue
<template>
  <div>
    <el-button @click="handlePrint">打印图片</el-button>
    <ImagePrint ref="imagePrintRef" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import ImagePrint from '@/components/ImagePrint/index.vue';

const imagePrintRef = ref();

const handlePrint = () => {
  const images = [
    'https://example.com/image1.jpg',
    'https://example.com/image2.jpg'
  ];
  
  imagePrintRef.value?.print(images);
};
</script>
```

### 实际业务场景（参考 Wcy_list.vue）

```vue
<template>
  <div>
    <!-- 打印按钮 -->
    <el-button type="warning" @click="handleTestPrint">
      打印图片
    </el-button>
    
    <!-- 图片打印组件 -->
    <ImagePrint ref="imagePrintRef" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import ImagePrint from '@/components/ImagePrint/index.vue';

const imagePrintRef = ref();

// 打印图片处理函数
const handleTestPrint = () => {
  // 从接口获取或本地定义图片URL数组
  const testImages = [
    'http://10.0.15.23:9000/lis-bucket/2628ffa7d6b345bda9d1f7fe8bb643d2.png',
    'http://10.0.15.23:9000/lis-bucket/bdb6f8f14acb4c179f4e3186834516e4.png',
    'http://10.0.15.23:9000/lis-bucket/another-image.png'
  ];
  
  // 调用打印方法
  imagePrintRef.value?.print(testImages);
};
</script>
```

### 结合表格选中数据打印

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
      <el-table-column prop="imageUrl" label="图片" />
    </el-table>
    
    <!-- 打印按钮 -->
    <el-button 
      type="primary" 
      @click="handlePrintSelected"
      :disabled="!selectedRows.length"
    >
      打印选中图片
    </el-button>
    
    <!-- 图片打印组件 -->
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
  { id: 1, name: '图片1', imageUrl: 'http://example.com/1.jpg' },
  { id: 2, name: '图片2', imageUrl: 'http://example.com/2.jpg' }
]);

// 选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 打印选中的图片
const handlePrintSelected = () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请选择要打印的数据');
    return;
  }
  
  // 提取图片URL
  const imageUrls = selectedRows.value
    .map(row => row.imageUrl)
    .filter(url => url); // 过滤空值
  
  if (!imageUrls.length) {
    ElMessage.warning('选中数据中没有可打印的图片');
    return;
  }
  
  // 调用打印
  imagePrintRef.value?.print(imageUrls);
};
</script>
```

## API 说明

### 方法

| 方法名 | 说明 | 参数 | 返回值 |
|--------|------|------|--------|
| print | 打印图片 | imageUrls: Array<string> | Promise<void> |

### 参数说明

#### print(imageUrls)

- **imageUrls**: `Array<string>`
  - 必填
  - 图片URL数组
  - 支持相对路径和绝对路径
  - 建议使用完整的 HTTP/HTTPS URL

## 注意事项

### 1. 图片跨域问题

如果图片来自不同域名，需要确保服务器配置了 CORS 响应头：

```
Access-Control-Allow-Origin: *
```

### 2. 图片加载失败

组件会自动等待图片加载，但如果图片加载失败，打印预览中会显示空白或占位符。建议：

- 打印前验证图片URL有效性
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

### 3. 打印样式

- 默认使用 A4 纸张尺寸（210mm × 297mm）
- 图片自动居中并适应页面
- 每张图片独立成页

### 4. 浏览器兼容性

- Chrome/Edge: ✅ 完全支持
- Firefox: ✅ 完全支持
- Safari: ✅ 完全支持
- IE11: ❌ 不支持（建议使用现代浏览器）

### 5. 性能优化

- 建议单次打印图片数量不超过 50 张
- 大图片会自动缩放适应页面
- 组件会自动清理 iframe，避免内存泄漏

## 常见问题

### Q1: 打印预览只显示第一张图片？

**A**: 已在最新版本修复。确保使用的是更新后的组件代码，关键改进：
- 移除 iframe 固定高度限制
- 使用 `@page { size: A4 portrait; }` 明确纸张尺寸
- 每个 `.print-page` 设置 `min-height: 297mm`

### Q2: 图片显示不完整或被裁剪？

**A**: 组件使用 `object-fit: contain` 确保图片完整显示。如果仍有问题，检查：
- 图片原始尺寸是否过大
- 是否有自定义样式覆盖

### Q3: 打印时图片模糊？

**A**: 这通常是图片分辨率问题，建议：
- 使用高分辨率图片（至少 1200×1600 像素）
- 在浏览器打印设置中选择"高质量"

### Q4: 如何自定义打印样式？

**A**: 可以修改组件内的 CSS 样式，例如添加页眉页脚、调整边距等：

```css
@page { 
  margin: 10mm; 
  size: A4 portrait;
}
.print-page {
  padding: 10mm;
}
```

## 更新日志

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
