<template>
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="80%"
    :close-on-click-modal="false"
    :destroy-on-close="true"
    @close="handleClose"
  >
    <div class="pdf-dialog-content">
      <PdfViewer
        v-if="dialogVisible && pdfConfig.templateId"
        ref="pdfViewerRef"
        :template-id="pdfConfig.templateId"
        :token="pdfConfig.token"
        :server-url="pdfConfig.serverUrl"
        :project-code="pdfConfig.projectCode"
        :mode="pdfConfig.mode"
        :custom-inputs="pdfConfig.customInputs"
        :query-params="pdfConfig.queryParams"
        :additional-data="pdfConfig.additionalData"
        :special-inputs="pdfConfig.specialInputs"
        :show-toolbar="true"
        :enable-download="true"
        :initial-zoom="1"
        @ready="handleReady"
        @error="handleError"
      />
    </div>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
        <!-- <el-button type="primary" @click="handlePrint" :loading="isPrinting">打印</el-button> -->
        <!-- <el-button type="success" @click="handleDownload" :loading="isDownloading">下载</el-button> -->
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import PdfViewer from '@/components/PdfViewer/index.vue'

const dialogVisible = ref(false)
const dialogTitle = ref('PDF预览')
const pdfViewerRef = ref(null)
const isPrinting = ref(false)
const isDownloading = ref(false)

// PDF配置
const pdfConfig = reactive({
  templateId: '',
  token: '',
  serverUrl: '',
  projectCode: '',
  mode: 'preview', // preview 或 realtime
  customInputs: null,
  queryParams: null,
  additionalData: null,
  specialInputs: null
})

/**
 * 打开弹窗
 * @param {Object} config - PDF配置参数
 * @param {String} config.templateId - 模板ID
 * @param {String} config.token - Token
 * @param {String} config.serverUrl - 服务器地址
 * @param {String} config.projectCode - 项目编号
 * @param {String} config.mode - 模式 preview/realtime
 * @param {Array} config.customInputs - 自定义数据(preview模式)
 * @param {Object} config.queryParams - 查询参数(realtime模式)
 * @param {Object} config.additionalData - 附加数据
 * @param {Object} config.specialInputs - 特殊输入
 * @param {String} title - 弹窗标题
 */
const openDialog = (config, title = 'PDF预览') => {
  Object.assign(pdfConfig, {
    templateId: config.templateId || '',
    token: config.token || '',
    serverUrl: config.serverUrl || '',
    projectCode: config.projectCode || '',
    mode: config.mode || 'preview',
    customInputs: config.customInputs || null,
    queryParams: config.queryParams || null,
    additionalData: config.additionalData || null,
    specialInputs: config.specialInputs || null
  })
  
  dialogTitle.value = title
  dialogVisible.value = true
}

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
  isPrinting.value = false
  isDownloading.value = false
}

// PDF准备就绪
const handleReady = (viewer) => {
  console.log('PDF Viewer Ready:', viewer)
}

// PDF错误处理
const handleError = (error) => {
  console.error('PDF Viewer Error:', error)
  ElMessage.error('PDF加载失败: ' + error.message)
}

// 打印PDF
const handlePrint = async () => {
  if (!pdfViewerRef.value) {
    ElMessage.warning('PDF未加载完成')
    return
  }
  
  try {
    isPrinting.value = true
    await pdfViewerRef.value.printFile('default')
    ElMessage.success('打印成功')
  } catch (error) {
    console.error('打印失败:', error)
    ElMessage.error('打印失败: ' + error.message)
  } finally {
    isPrinting.value = false
  }
}

// 下载PDF
const handleDownload = async () => {
  if (!pdfViewerRef.value) {
    ElMessage.warning('PDF未加载完成')
    return
  }
  
  try {
    isDownloading.value = true
    await pdfViewerRef.value.downloadPDF()
    ElMessage.success('下载成功')
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载失败: ' + error.message)
  } finally {
    isDownloading.value = false
  }
}

// 暴露方法给父组件
defineExpose({
  openDialog
})
</script>

<style scoped>
.pdf-dialog-content {
  height: 65vh;
  min-height: 500px;
  overflow: hidden;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
