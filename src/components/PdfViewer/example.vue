<template>
  <div class="example-container">
    <div class="example-header">
      <h2>PDF Viewer 第三方集成示例</h2>
    </div>
    
    <div class="example-body">
      <!-- 左侧配置区 -->
      <div class="config-panel">
        <el-card class="config-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>配置参数</span>
              <div class="header-actions">
                <el-button size="small" type="primary" @click="reloadTemplate">重新加载</el-button>
                <el-button size="small" @click="clearCache">清除缓存</el-button>
              </div>
            </div>
          </template>
          <el-form :model="config" label-width="100px" size="small">
            <el-form-item label="渲染模式" required>
              <el-radio-group v-model="config.mode">
                <el-radio label="preview">预览模式</el-radio>
                <el-radio label="realtime">实时渲染</el-radio>
              </el-radio-group>
              <div style="font-size: 12px; color: #909399; margin-top: 4px;">
                预览模式：使用默认值或自定义参数；实时渲染：查询数据集数据
              </div>
            </el-form-item>
            <el-form-item label="模板ID" required>
              <el-input v-model="config.templateId" placeholder="请输入模板ID" />
            </el-form-item>
            <el-form-item label="第三方Token" required>
              <el-input v-model="config.token" type="password" placeholder="请输入第三方Token" show-password />
            </el-form-item>
            <el-form-item label="服务器地址" required>
              <el-input v-model="config.serverUrl" placeholder="http://10.0.13.190:32005">
                <template #append>
                  <span style="font-size: 12px; color: #909399;">/tpl/tplTemplate/{id}</span>
                </template>
              </el-input>
              <div style="font-size: 12px; color: #909399; margin-top: 4px;">
                完整接口地址：{{ config.serverUrl }}/tpl/tplTemplate/{{ config.templateId || '{id}' }}
              </div>
            </el-form-item>
            <el-form-item label="项目编号">
              <el-input v-model="config.projectCode" placeholder="请输入项目编号" />
            </el-form-item>
            
            <!-- 实时渲染模式的查询参数 -->
            <el-form-item v-if="config.mode === 'realtime'" label="查询参数">
              <el-input 
                v-model="queryParamsStr" 
                type="textarea" 
                :rows="3"
                placeholder='{"id": "123"}'
              />
              <el-button type="primary" size="small" style="margin-top: 8px;" @click="handleQuery">
                查询数据
              </el-button>
            </el-form-item>
            
            <!-- 实时渲染模式的附加数据 -->
            <el-form-item v-if="config.mode === 'realtime'" label="附加数据">
              <el-input 
                v-model="additionalDataStr" 
                type="textarea" 
                :rows="3"
                placeholder='{"printTime": "2024-01-01 12:00:00"}'
              />
              <div style="font-size: 12px; color: #909399; margin-top: 4px;">
                附加数据（如打印时间），会覆盖查询结果中的对应字段
              </div>
            </el-form-item>
            
            <!-- 特殊输入参数（两种模式都可用） -->
            <el-form-item label="特殊输入">
              <el-input 
                v-model="specialInputsStr" 
                type="textarea" 
                :rows="4"
                placeholder='{"code128": "123456", "printTime": "2024-01-01 12:00:00"}'
              />
              <div style="display: flex; gap: 8px; margin-top: 8px;">
                <el-button type="primary" size="small" @click="generatePrintTime">
                  生成当前时间
                </el-button>
              </div>
              <div style="font-size: 12px; color: #909399; margin-top: 4px;">
                code128: 设置所有 code128 类型字段的值<br/>
                printTime: 设置 printTime 字段的值
              </div>
            </el-form-item>
            
            <!-- 预览模式的自定义参数 -->
            <el-form-item v-if="config.mode === 'preview'" label="自定义参数">
              <el-input 
                v-model="customInputsStr" 
                type="textarea" 
                :rows="5"
                placeholder='{"field1": "value1", "field2": "value2"}'
              />
              <div style="font-size: 12px; color: #909399; margin-top: 4px;">
                JSON 对象格式，字段名对应模板中的字段
              </div>
            </el-form-item>
          </el-form>
        </el-card>
        
        <div class="example-controls">
          <el-button type="success" @click="getPdfBase64">获取Base64</el-button>
          <el-button type="warning" @click="handlePrintFile">打印文件</el-button>
          <el-button type="info" @click="handlePrintUrl">打印URL</el-button>
          <el-button type="danger" @click="handlePrintTemplate">模板直渲打印</el-button>
        </div>
      </div>
      
      <!-- 右侧预览区 -->
      <div class="preview-panel">
        <PdfViewer
          v-if="config.templateId && config.token && config.serverUrl"
          ref="viewerRef"
          :template-id="config.templateId"
          :token="config.token"
          :server-url="config.serverUrl"
          :project-code="config.projectCode"
          :mode="config.mode"
          :custom-inputs="customInputs"
          :query-params="queryParams"
          :additional-data="additionalData"
          :special-inputs="specialInputs"
          :auto-load="true"
          :show-toolbar="true"
          :enable-download="true"
          :initial-zoom="1"
          @ready="handleReady"
          @error="handleError"
          @download="handleDownload"
          @template-loaded="handleTemplateLoaded"
          @data-loaded="handleDataLoaded"
        />
        <el-empty v-else description="请填写必填参数" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import PdfViewer from './index.vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const viewerRef = ref(null)

// 本地缓存的 key
const CACHE_KEY = 'pdf_viewer_config'

// 从本地缓存加载配置
const loadConfigFromCache = () => {
  try {
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) {
      const parsed = JSON.parse(cached)
      config.value = { ...config.value, ...parsed.config }
      queryParamsStr.value = parsed.queryParamsStr || ''
      customInputsStr.value = parsed.customInputsStr || ''
      additionalDataStr.value = parsed.additionalDataStr || ''
      specialInputsStr.value = parsed.specialInputsStr || ''
      ElMessage.success('已加载上次保存的配置')
    }
  } catch (e) {
    console.error('加载缓存配置失败', e)
  }
}

// 保存配置到本地缓存
const saveConfigToCache = () => {
  try {
    const data = {
      config: config.value,
      queryParamsStr: queryParamsStr.value,
      customInputsStr: customInputsStr.value,
      additionalDataStr: additionalDataStr.value,
      specialInputsStr: specialInputsStr.value,
      timestamp: Date.now()
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('保存配置到缓存失败', e)
  }
}

// 第三方集成配置
const config = ref({
  mode: 'preview', // 默认预览模式
  templateId: '',
  token: '',
  serverUrl: '',
  projectCode: ''
})

const queryParamsStr = ref('')
const customInputsStr = ref('')
const additionalDataStr = ref('')
const specialInputsStr = ref('{"code128": "", "printTime": ""}')

// 监听配置变化，自动保存到缓存
watch([config, queryParamsStr, customInputsStr, additionalDataStr, specialInputsStr], () => {
  saveConfigToCache()
}, { deep: true })

// 组件挂载时加载缓存
onMounted(() => {
  loadConfigFromCache()
})

// 解析查询参数
const queryParams = computed(() => {
  if (!queryParamsStr.value || config.value.mode !== 'realtime') return null
  try {
    return JSON.parse(queryParamsStr.value)
  } catch (e) {
    return null
  }
})

// 解析附加数据（实时渲染模式）
const additionalData = computed(() => {
  if (!additionalDataStr.value || config.value.mode !== 'realtime') return null
  try {
    return JSON.parse(additionalDataStr.value)
  } catch (e) {
    return null
  }
})

// 解析特殊输入参数（两种模式都可用）
const specialInputs = computed(() => {
  if (!specialInputsStr.value) return null
  try {
    return JSON.parse(specialInputsStr.value)
  } catch (e) {
    return null
  }
})

// 解析自定义输入（预览模式使用对象格式）
const customInputs = computed(() => {
  if (!customInputsStr.value || config.value.mode !== 'preview') return null
  try {
    const parsed = JSON.parse(customInputsStr.value)
    // 如果是对象，包装成数组格式 [{}]
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return [parsed]
    }
    // 如果已经是数组，直接返回
    if (Array.isArray(parsed)) {
      return parsed
    }
    return null
  } catch (e) {
    return null
  }
})

// 生成当前时间到 printTime
const generatePrintTime = () => {
  try {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    const seconds = String(now.getSeconds()).padStart(2, '0')
    const currentTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    
    // 解析现有的 specialInputs
    let specialInputs = {}
    if (specialInputsStr.value) {
      try {
        specialInputs = JSON.parse(specialInputsStr.value)
      } catch (e) {
        // 如果解析失败，使用空对象
      }
    }
    
    // 更新 printTime
    specialInputs.printTime = currentTime
    
    // 更新输入框
    specialInputsStr.value = JSON.stringify(specialInputs, null, 2)
    
    ElMessage.success(`已生成打印时间: ${currentTime}`)
  } catch (e) {
    ElMessage.error('生成打印时间失败')
  }
}

// 清除缓存
const clearCache = () => {
  try {
    localStorage.removeItem(CACHE_KEY)
    config.value = {
      mode: 'preview',
      templateId: '',
      token: '',
      serverUrl: '',
      projectCode: ''
    }
    queryParamsStr.value = ''
    customInputsStr.value = ''
    additionalDataStr.value = ''
    specialInputsStr.value = ''
    ElMessage.success('缓存已清除')
  } catch (e) {
    ElMessage.error('清除缓存失败')
  }
}

// 重新加载模板
const reloadTemplate = () => {
  viewerRef.value?.reload()
}

// 查询数据（实时渲染模式）
const handleQuery = async () => {
  try {
    if (!queryParamsStr.value) {
      ElMessage.warning('请输入查询参数')
      return
    }
    const params = JSON.parse(queryParamsStr.value)
    await viewerRef.value?.queryData(params)
    ElMessage.success('数据查询成功')
  } catch (e) {
    ElMessage.error('查询参数格式错误或查询失败')
  }
}

// 获取 PDF Base64
const getPdfBase64 = async () => {
  try {
    const base64 = await viewerRef.value?.getPdfBase64()
    console.log('PDF Base64 数据:', base64)
    console.log('Base64 长度:', base64?.length)
    ElMessage.success(`已获取 PDF Base64 数据（长度: ${base64?.length}）`)
    
    // 可以将 base64 复制到剪贴板
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(base64)
      ElMessage.success('Base64 已复制到剪贴板')
    }
  } catch (e) {
    console.error('获取 Base64 失败:', e)
    ElMessage.error('获取 Base64 失败: ' + e.message)
  }
}

// 打印文件
const handlePrintFile = async () => {
  try {
    const serviceType = 'lis-barcode' // 服务类型，可根据需要修改
    const result = await viewerRef.value?.printFile(serviceType)
    ElMessage.success('打印成功')
    console.log('打印结果:', result)
  } catch (e) {
    console.error('打印文件失败:', e)
    ElMessage.error('打印文件失败: ' + e.message)
  }
}

// 模板直渲打印（C# 打印代理 type=template，组件内完成数据组装）
const handlePrintTemplate = async () => {
  try {
    const serviceType = 'lis-barcode'
    const start = performance.now()
    const result = await viewerRef.value?.printTemplate(serviceType)
    const ms = Math.round(performance.now() - start)
    ElMessage.success(`模板打印已发送（${ms}ms）`)
    console.log('打印结果:', result)
  } catch (e) {
    console.error('模板直渲打印失败:', e)
    ElMessage.error('模板直渲打印失败: ' + e.message)
  }
}

// 打印URL
const handlePrintUrl = async () => {
  try {
    // 弹窗让用户输入PDF文件的网络地址
    const { value: pdfUrl } = await ElMessageBox.prompt(
      '请输入PDF文件的网络地址',
      '打印URL',
      {
        confirmButtonText: '打印',
        cancelButtonText: '取消',
        inputPlaceholder: 'http://example.com/file.pdf'
      }
    )
    
    if (!pdfUrl) {
      return
    }
    
    const serviceType = 'lis-barcode' // 服务类型，可根据需要修改
    const result = await viewerRef.value?.printUrl(serviceType, pdfUrl)
    ElMessage.success('打印成功')
    console.log('打印结果:', result)
  } catch (e) {
    // 用户取消
    if (e === 'cancel') {
      return
    }
    console.error('打印URL失败:', e)
    ElMessage.error('打印URL失败: ' + e.message)
  }
}

// 事件处理
const handleReady = (viewer) => {
  // console.log('预览器已就绪', viewer)
  ElMessage.success('预览器初始化成功')
}

const handleError = (error) => {
  console.error('预览器错误', error)
  ElMessage.error(error.message || '预览器发生错误')
}

const handleDownload = (pdf) => {
  console.log('PDF已下载', pdf)
  ElMessage.success('PDF下载成功')
}

const handleTemplateLoaded = ({ template, inputs, metadata }) => {
  console.log('模板已加载', template, inputs, metadata)
  ElMessage.success('模板加载成功')
}

const handleDataLoaded = ({ data, inputs }) => {
  console.log('数据已加载', data, inputs)
  ElMessage.success('数据加载成功')
}
</script>

<style scoped>
.example-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;
}

.example-header {
  padding: 16px 20px;
  background: white;
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.example-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.example-body {
  flex: 1;
  display: flex;
  gap: 16px;
  padding: 16px;
  overflow: hidden;
}

.config-panel {
  width: 400px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}

.config-card {
  flex-shrink: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.example-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 0 16px;
}

.preview-panel {
  flex: 1;
  overflow: hidden;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}
</style>
