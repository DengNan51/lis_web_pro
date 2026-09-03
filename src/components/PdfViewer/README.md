# PDF Viewer 组件

基于 pdfme 的 PDF 预览和渲染组件，支持第三方集成、模板预览、实时数据渲染、缩放控制和下载功能。

## 安装

### 1. 配置私有仓库

```bash
# 设置 @zyxx 作用域的私有仓库地址
npm config set @zyxx:registry http://10.0.15.7:8082/repository/local-npm/
```

### 2. 安装组件

```bash
npm install @zyxx/pdfme-viewer
```

这会自动安装所需的 peerDependencies（@pdfme/ui、@pdfme/generator 等）。

## 快速开始

```vue
<template>
  <PdfViewer
    template-id="your-template-id"
    token="your-token"
    server-url="http://your-server.com"
    mode="preview"
  />
</template>

<script setup>
import PdfViewer from '@zyxx/pdfme-viewer'
</script>
```

## API

### Props

| 参数 | 类型 | 默认值 | 必填 | 说明 |
|------|------|--------|------|------|
| templateId | String | - | 是 | 模板ID |
| token | String | - | 是 | 第三方Token |
| serverUrl | String | - | 是 | 服务器地址 |
| projectCode | String | - | 是 | 项目编号 |
| mode | String | 'preview' | 否 | 渲染模式：preview（预览）/ realtime（实时） |
| customInputs | Array | null | 否 | 预览模式的自定义数据 |
| queryParams | Object | null | 否 | 实时模式的查询参数 |
| additionalData | Object | null | 否 | 实时模式的附加数据（覆盖查询结果） |
| specialInputs | Object | null | 否 | 特殊输入参数（code128 类型和 printTime 字段） |
| autoLoad | Boolean | true | 否 | 是否自动加载 |
| showToolbar | Boolean | true | 否 | 显示工具栏 |
| enableDownload | Boolean | true | 否 | 启用下载 |
| initialZoom | Number | 1 | 否 | 初始缩放 |

### Events

| 事件 | 参数 | 说明 |
|------|------|------|
| ready | viewer | 初始化完成 |
| error | error | 发生错误 |
| download | pdf | 下载完成 |
| template-loaded | { template, inputs, metadata } | 模板加载完成 |
| data-loaded | { data, inputs } | 数据加载完成 |

### Methods

| 方法 | 参数 | 说明 |
|------|------|------|
| downloadPDF | - | 下载 PDF |
| getPdfBase64 | - | 获取 Base64 |
| printFile | serviceType | 打印当前PDF文件（传入服务类型） |
| printUrl | serviceType, url | 打印网络PDF文件（传入服务类型和PDF网络地址） |
| printTemplate | serviceType | 模板直渲打印（使用当前模板和已处理数据） |
| loadTemplateFromServer | - | 拉取并解析模板，不自动重建 Viewer |
| reload | - | 重新加载模板、处理当前数据并重建 Viewer |
| queryData | params | 查询数据并重建 Viewer（实时模式） |

> 为避免无意的重复渲染，组件不会监听 props 的变化自动重建 Viewer。首次加载由 `autoLoad` 控制；模板、查询参数或输入数据变化后，请显式调用 `reload`、`queryData`、`updateTemplate` 或 `updateInputs`。

## 使用示例

### 预览模式（使用默认值）

```vue
<template>
  <PdfViewer
    template-id="123"
    token="your-token"
    server-url="http://10.0.13.190:32005"
    mode="preview"
  />
</template>
```

### 预览模式（自定义数据）

```vue
<template>
  <PdfViewer
    template-id="123"
    token="your-token"
    server-url="http://10.0.13.190:32005"
    mode="preview"
    :custom-inputs="customData"
  />
</template>

<script setup>
import { ref } from 'vue'

const customData = ref([{
  name: '张三',
  age: '25'
}])
</script>
```

### 实时渲染模式

```vue
<template>
  <PdfViewer
    ref="viewerRef"
    template-id="123"
    token="your-token"
    server-url="http://10.0.13.190:32005"
    project-code="your-project"
    mode="realtime"
    :query-params="queryParams"
    :additional-data="additionalData"
  />
  <button @click="handleQuery">查询数据</button>
</template>

<script setup>
import { ref } from 'vue'

const viewerRef = ref(null)
const queryParams = ref({ id: '123' })
const additionalData = ref({ printTime: '2024-01-01 12:00:00' })

const handleQuery = async () => {
  await viewerRef.value?.queryData({ id: '456' })
}
</script>
```

### 获取 PDF Base64

```vue
<template>
  <PdfViewer ref="viewerRef" ... />
  <button @click="getBase64">获取Base64</button>
</template>

<script setup>
import { ref } from 'vue'

const viewerRef = ref(null)

const getBase64 = async () => {
  const base64 = await viewerRef.value?.getPdfBase64()
  console.log('PDF Base64:', base64)
}
</script>
```

### 使用特殊输入参数

`specialInputs` 用于批量设置特定类型或字段的值，优先级最高。

```vue
<template>
  <PdfViewer
    template-id="123"
    token="your-token"
    server-url="http://10.0.13.190:32005"
    mode="preview"
    :special-inputs="specialInputs"
  />
</template>

<script setup>
import { ref } from 'vue'

const specialInputs = ref({
  code128: '123456',                    // 设置所有 code128 类型字段的值
  printTime: '2024-01-01 12:00:00'      // 设置所有包含 printTime 的字段的值
})
</script>
```

**说明：**
- `code128`: 会自动查找模板中所有 `type === 'code128'` 的字段并设置值
- `printTime`: 会自动查找模板中所有字段名包含 `printTime` 的字段并设置值
- 在循环模式下（多页），会自动处理带 `_page0`, `_page1` 等后缀的字段
- 可以与 `customInputs` 或 `additionalData` 同时使用，`specialInputs` 优先级最高

**数据填充优先级（从低到高）：**
1. 模板默认值（sampledata）
2. 数据集查询结果（实时渲染模式）
3. `additionalData`（实时渲染模式）
4. `customInputs`（预览模式）
5. `specialInputs`（最高优先级）

## 渲染模式说明

### preview（预览模式）
- 使用模板中的默认值或自定义参数
- 适合快速预览和测试
- 通过 `customInputs` 传入自定义数据

### realtime（实时渲染模式）
- 查询数据集获取实时数据
- 需要配置 `projectCode` 和 `queryParams`
- 支持通过 `additionalData` 覆盖特定字段（如打印时间）
- 自动处理多条数据的循环渲染（复制页面）

### specialInputs（特殊输入参数）
- 用于批量设置特定类型或字段的值
- 支持 `code128` 类型字段和包含 `printTime` 的字段
- 优先级最高，会覆盖其他方式设置的值
- 两种模式（preview 和 realtime）都可使用

## 注意事项

- 字体文件 `SourceHanSansCN-Medium.ttf` 需放在 `public/font/` 目录
- 服务器地址格式：`http://host:port`（不含路径）
- 实时模式需要模板配置数据集ID
- 缩放范围：0.5 - 2.5
- 依赖 Element Plus 图标和按钮组件

## 打印功能

组件提供三种打印方法，用于将 PDF 或 pdfme 模板发送到本地打印服务进行打印。

### printFile(serviceType)

打印当前预览的 PDF 文件。

**参数：**
- `serviceType` (String): 服务类型，用于匹配打印机映射

**流程：**
1. 检查打印服务是否可用（默认地址：`http://localhost:32603`）
2. 如果服务不可用，弹窗提示用户输入新的打印服务地址
3. 查询该服务类型是否有可用的打印机
4. 生成当前 PDF 的 Base64 数据
5. 发送到打印服务执行打印

```vue
<template>
  <PdfViewer ref="viewerRef" ... />
  <button @click="handlePrint">打印</button>
</template>

<script setup>
import { ref } from 'vue'

const viewerRef = ref(null)

const handlePrint = async () => {
  try {
    const result = await viewerRef.value?.printFile('default')
    console.log('打印成功:', result)
  } catch (e) {
    console.error('打印失败:', e.message)
  }
}
</script>
```

### printUrl(serviceType, url)

打印网络上的 PDF 文件。

**参数：**
- `serviceType` (String): 服务类型，用于匹配打印机映射
- `url` (String): PDF 文件的网络地址

**流程：**
1. 检查打印服务是否可用
2. 如果服务不可用，弹窗提示用户输入新的打印服务地址
3. 查询该服务类型是否有可用的打印机
4. 将 URL 发送到打印服务，由打印服务下载并打印

```vue
<template>
  <PdfViewer ref="viewerRef" ... />
  <button @click="handlePrintUrl">打印URL</button>
</template>

<script setup>
import { ref } from 'vue'

const viewerRef = ref(null)

const handlePrintUrl = async () => {
  try {
    const pdfUrl = 'http://example.com/document.pdf'
    const result = await viewerRef.value?.printUrl('default', pdfUrl)
    console.log('打印成功:', result)
  } catch (e) {
    console.error('打印失败:', e.message)
  }
}
</script>
```

### printTemplate(serviceType)

将当前 pdfme 模板和已处理的数据直接发送给本地打印代理，由打印代理完成绘制和打印，使用请求类型 `type: 'template'`。该方式跳过浏览器生成 PDF 和 PDF 光栅化，适合标签等小版面高速打印。

**处理规则：**

- 组件按 `inputs[0]` 的字段名匹配模板 schema，并将字段值写入对应的 `content`
- 发送前移除模板中的 `sampledata`，避免把示例数据交给打印代理
- 仅支持 `basePdf` 为 `{ width, height }` 数值对象的空白页面模板，不支持背景 PDF
- 打印代理需支持 `type: 'template'`，旧版本可能返回“type 参数无效”
- 打印代理当前仅支持 `text` 和 `code128` 等约定的直渲元素类型

```vue
<script setup>
import { ref } from 'vue'

const viewerRef = ref(null)

const handlePrintTemplate = async () => {
  try {
    const result = await viewerRef.value?.printTemplate('lis-barcode')
    console.log('模板打印成功:', result)
  } catch (e) {
    console.error('模板打印失败:', e.message)
  }
}
</script>
```

### 打印服务说明

打印功能依赖本地打印服务（ZYPrintAgent），需要确保：

1. **打印服务已启动**：默认监听 `http://localhost:32603`
2. **服务类型已配置**：在打印服务中配置服务类型与打印机的映射关系

**打印服务接口：**
- `GET /status` - 检查服务状态
- `GET /printer/available?service={serviceType}` - 查询可用打印机
- `POST /print` - 执行打印（参数：service, type, data）

**智能地址管理：**
- 打印服务地址会缓存到 localStorage
- 每隔 5 分钟自动检查默认地址是否恢复可用
- 如果默认地址恢复可用，自动切换回默认地址
