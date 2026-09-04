<template>
  <div class="pdf-viewer-wrapper">
    <!-- 工具栏 -->
    <div v-if="showToolbar" class="viewer-toolbar">
      <div class="toolbar-left">
        <el-button size="small" :icon="ZoomIn" @click="handleZoomIn">放大</el-button>
        <el-button size="small" :icon="ZoomOut" @click="handleZoomOut">缩小</el-button>
        <el-button size="small" :icon="RefreshLeft" @click="handleResetZoom">重置</el-button>
        <span class="zoom-level">{{ Math.round(currentZoom * 100) }}%</span>
      </div>
      
      <div class="toolbar-right">
        <el-button 
          v-if="enableDownload"
          size="small" 
          :icon="Download" 
          type="primary"
          @click="handleDownloadPDF"
          :loading="isGenerating"
        >
          下载PDF
        </el-button>
      </div>
    </div>
    
    <!-- 预览容器 -->
    <div ref="viewerRef" class="viewer-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { Viewer } from '@pdfme/ui'
import { ZoomIn, ZoomOut, RefreshLeft, Download } from '@element-plus/icons-vue'
import { getFontsData } from './utils'
import { getPlugins } from './plugins'
import {
  useTemplateLoader,
  useDataProcessor,
  usePrintService,
  usePdfGenerator,
  useZoomControl
} from './composables'

const props = defineProps({
  templateId: { type: String, required: true },
  token: { type: String, required: true },
  serverUrl: { type: String, required: true },
  projectCode: { type: String, default: '' },
  businessParams: { type: Object, default: () => ({}) },
  mode: {
    type: String,
    default: 'preview',
    validator: (value) => ['preview', 'realtime'].includes(value)
  },
  customInputs: { type: Array, default: null },
  queryParams: { type: Object, default: null },
  additionalData: { type: Object, default: null },
  specialInputs: { type: Object, default: null },
  autoLoad: { type: Boolean, default: true },
  showToolbar: { type: Boolean, default: true },
  enableDownload: { type: Boolean, default: true },
  initialZoom: { type: Number, default: 1 },
  headless: { type: Boolean, default: false }
})

const emit = defineEmits(['ready', 'error', 'download', 'template-loaded', 'data-loaded'])

// Refs
const viewerRef = ref(null)
const viewer = ref(null)

// Composables
const templateLoader = useTemplateLoader(props, emit)
const { 
  template, inputs, templateMetadata, originalInputs, originalTemplate,
  loadTemplateFromServer, mergeInputs, generateInputsFromTemplate
} = templateLoader

const dataProcessor = useDataProcessor(props, templateLoader, emit)
const { applySpecialInputs, handleRealtimeQuery } = dataProcessor

const pdfGenerator = usePdfGenerator(templateLoader, emit)
const { isGenerating, getPdfBase64, downloadPDF } = pdfGenerator

const printService = usePrintService(getPdfBase64)
const { 
  printFile, printUrl, printTemplate: printTemplateRaw, getPrintServiceUrl, savePrintServiceUrl,
  updatePrintServiceUrlAndPrint, updatePrintServiceUrlAndPrintUrl,
  ensurePrintServiceAvailable, supportsTemplatePrint
} = printService

// 模板直渲打印（C# 打印代理 type=template）：用当前模板和已处理的 inputs 完成数据组装
const printTemplate = async (serviceType) => {
  if (!template.value) throw new Error('未加载模板')
  return await printTemplateRaw(serviceType, template.value, inputs.value)
}

// 根据本机打印代理能力自动选择模板直渲或浏览器生成 Base64 PDF
const printAuto = async (serviceType) => {
  if (!template.value) throw new Error('未加载模板')

  const serviceUrl = await ensurePrintServiceAvailable()
  if (await supportsTemplatePrint(serviceUrl)) {
    return await printTemplateRaw(serviceType, template.value, inputs.value)
  }
  return await printFile(serviceType)
}

// 初始化 viewer 的函数（供 zoom control 使用）
const reinitViewerWithZoom = async (zoomLevel) => {
  await initViewer(true, zoomLevel)
}

const zoomControl = useZoomControl(props.initialZoom, reinitViewerWithZoom)
const { currentZoom, setZoom, zoomIn, zoomOut, resetZoom } = zoomControl

// 初始化预览器
const initViewer = async (skipLoad = false, zoomLevel = 1) => {
  if (!viewerRef.value) return
  
  try {
    if (viewer.value) {
      viewer.value.destroy()
      viewer.value = null
    }
    
    if (!skipLoad && props.autoLoad && !template.value) {
      const success = await loadTemplateFromServer()
      if (!success) throw new Error('加载模板失败')
      
      // 处理模板加载后的数据初始化
      await handleTemplateLoaded()
    }
    
    if (!template.value) throw new Error('未加载模板')

    // 模板直渲打印只需要完成模板和数据准备，不创建浏览器端 Viewer，
    // 避免条码等插件在 Canvas 中生成图片 Data URL。
    if (props.headless) {
      emit('ready')
      return
    }
    
    const font = await getFontsData()
    const plugins = getPlugins()
    const pureTemplate = JSON.parse(JSON.stringify(template.value))
    const pureInputs = JSON.parse(JSON.stringify(inputs.value))
    
    viewer.value = new Viewer({
      domContainer: viewerRef.value,
      template: pureTemplate,
      inputs: pureInputs,
      options: { font, lang: 'zh', zoomLevel, maxZoom: 250 },
      plugins
    })
    
    currentZoom.value = zoomLevel
    emit('ready', viewer.value)
  } catch (error) {
    console.error('初始化预览器失败:', error)
    emit('error', error)
  }
}

// 模板加载后的数据处理
const handleTemplateLoaded = async () => {
  if (props.mode === 'preview') {
    if (props.customInputs) {
      const mergedInputs = originalInputs.value.map((originalItem, index) => {
        const customItem = props.customInputs[index] || {}
        return { ...originalItem, ...customItem }
      })
      inputs.value = mergedInputs
    } else {
      inputs.value = JSON.parse(JSON.stringify(originalInputs.value))
    }
    
    if (props.specialInputs && inputs.value.length > 0) {
      applySpecialInputs(inputs.value[0])
    }
  } else if (props.mode === 'realtime') {
    if (props.queryParams) {
      // 不传 reinit 回调：数据准备好后由外层 initViewer 统一渲染，避免重复构建 Viewer
      await handleRealtimeQuery(props.queryParams)
    } else {
      inputs.value = JSON.parse(JSON.stringify(originalInputs.value))
    }
  }
  
  emit('template-loaded', { 
    template: template.value, 
    inputs: inputs.value,
    metadata: templateMetadata.value
  })
}

// 销毁预览器
const destroyViewer = () => {
  if (viewer.value) {
    try {
      viewer.value.destroy()
      viewer.value = null
    } catch (error) {
      console.error('销毁预览器失败:', error)
    }
  }
}

// 更新模板
const updateTemplate = async (newTemplate) => {
  if (!viewerRef.value) return
  
  try {
    template.value = JSON.parse(JSON.stringify(newTemplate))
    await initViewer(true, currentZoom.value)
  } catch (error) {
    console.error('更新模板失败:', error)
    emit('error', error)
  }
}

// 更新输入数据
const updateInputs = async (newInputs) => {
  if (!viewer.value) return
  
  try {
    const baseInputs = JSON.parse(JSON.stringify(originalInputs.value))
    
    if (Array.isArray(newInputs)) {
      const mergedInputs = baseInputs.map((baseItem, index) => {
        const newItem = newInputs[index] || {}
        return { ...baseItem, ...newItem }
      })
      
      if (newInputs.length > baseInputs.length) {
        mergedInputs.push(...newInputs.slice(baseInputs.length))
      }
      
      inputs.value = mergedInputs
    } else {
      inputs.value = JSON.parse(JSON.stringify(newInputs))
    }
    
    await initViewer(true, currentZoom.value)
  } catch (error) {
    console.error('更新输入数据失败:', error)
    emit('error', error)
  }
}

// 自定义更新方法
const myUpdate = (newInputs) => {
  if (!viewer.value) {
    console.warn('Viewer 未初始化')
    return
  }
  
  try {
    inputs.value = mergeInputs(newInputs)
    
    if (props.specialInputs && inputs.value.length > 0) {
      applySpecialInputs(inputs.value[0])
    }
    
    initViewer(true, currentZoom.value)
  } catch (error) {
    console.error('myUpdate 更新失败:', error)
    emit('error', error)
  }
}

// 事件处理
const handleZoomIn = () => zoomIn()
const handleZoomOut = () => zoomOut()
const handleResetZoom = () => resetZoom()
const handleDownloadPDF = () => downloadPDF()

// 完整重载：重新拉取模板 + 处理数据 + 重建 Viewer（供外部主动触发）
const reload = async () => {
  const success = await loadTemplateFromServer()
  if (success && template.value) {
    await handleTemplateLoaded()
    await initViewer(true, currentZoom.value)
  }
}

// 暴露方法给父组件
defineExpose({
  updateTemplate,
  updateInputs,
  myUpdate,
  setZoom,
  downloadPDF: handleDownloadPDF,
  getPdfBase64,
  printFile,
  printUrl,
  printTemplate,
  printAuto,
  updatePrintServiceUrlAndPrint,
  updatePrintServiceUrlAndPrintUrl,
  getPrintServiceUrl,
  savePrintServiceUrl,
  loadTemplateFromServer,
  reload,
  queryData: (params) => handleRealtimeQuery(params, () => initViewer(true, currentZoom.value)),
  getViewer: () => viewer.value,
  getTemplate: () => template.value,
  getInputs: () => inputs.value,
  getOriginalInputs: () => originalInputs.value
})

onMounted(() => {
  initViewer(false, props.initialZoom)
})

onBeforeUnmount(() => {
  destroyViewer()
})
</script>

<style scoped>
.pdf-viewer-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f5f7fa;
}

.viewer-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: white;
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.zoom-level {
  margin-left: 8px;
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.viewer-container {
  flex: 1;
  overflow: auto;
  padding: 20px;
  transition: transform 0.2s ease;
}
</style>
