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
        <el-button type="primary" @click="handlePrint" :loading="isPrinting">打印</el-button>
        <!-- <el-button type="success" @click="handleDownload" :loading="isDownloading">下载</el-button> -->
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import PdfViewer from '@/components/PdfViewer/index.vue'

const props = defineProps({
  // 接收外部传入的打印处理函数
  onPrint: {
    type: Function,
    default: null
  }
})

const dialogVisible = ref(false)
const dialogTitle = ref('PDF预览')
const pdfViewerRef = ref(null)
const isPrinting = ref(false)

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
  specialInputs: null,
  serviceType: 'lis-report', // 打印服务类型，用于区分打印机
  barCodes: '' // 条码数据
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
 * @param {String} config.serviceType - 打印服务类型，用于区分打印机
 * @param {String} config.barCodes - 条码数据
 * @param {Function} config.onPrint - 自定义打印处理函数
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
    specialInputs: config.specialInputs || null,
    serviceType: config.serviceType || 'lis-report',
    barCodes: config.barCodes || '',
    onPrint: config.onPrint || null
  })
  
  dialogTitle.value = title
  dialogVisible.value = true
}

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
  isPrinting.value = false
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

// 打印PDF - 使用外部传入的打印处理函数
const handlePrint = async () => {
  if (!pdfViewerRef.value) {
    ElMessage.warning('PDF未加载完成')
    return
  }
  
  if (!pdfConfig.barCodes) {
    ElMessage.warning('条码数据为空')
    return
  }
  
  // 如果有自定义打印函数，使用自定义函数
  if (pdfConfig.onPrint) {
    isPrinting.value = true
    try {
      await pdfConfig.onPrint(pdfViewerRef.value, pdfConfig.serviceType, pdfConfig.barCodes)
      // 打印成功后关闭弹窗
      dialogVisible.value = false
    } catch (error) {
      console.error('打印失败:', error)
    } finally {
      isPrinting.value = false
    }
  } else {
    // 默认打印逻辑
    try {
      isPrinting.value = true
      await pdfViewerRef.value.printFile(pdfConfig.serviceType, pdfConfig.barCodes)
      ElMessage.success('打印成功')
      dialogVisible.value = false
    } catch (error) {
      console.error('打印失败:', error)
      ElMessage.error('打印失败: ' + (error.message || '未知错误'))
    } finally {
      isPrinting.value = false
    }
  }
}

// 暴露方法给父组件
defineExpose({
  openDialog,
  pdfViewerRef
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
