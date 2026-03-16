<template>
  <el-dialog 
    v-model="dialogVisible" 
    :title="dialogTitle" 
    :close-on-click-modal="false" 
    :close-on-press-escape="false"
    @close="handleClose"
  >
    <div class="template-print-container" v-loading="isLoading" element-loading-text="正在加载模板数据...">
      <div class="canvas-editor-wrapper">
        <div class="canvas-editor"></div>
      </div>
    </div>
    <template #footer>
      <div class="toolbar">
        <el-button v-if="showPrintBtn" type="primary" @click="handlePrint">打印</el-button>
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, nextTick } from "vue";
import { ElMessage } from 'element-plus';
import {
  useTemplateLoader,
  useDataProcessor,
  useImageProcessor,
  useCanvasRenderer,
  usePrinter,
  usePrintRecordUploader
} from './composables';

// ==================== 状态管理 ====================
const dialogVisible = ref(false);
const dialogTitle = ref('打印预览');
const showPrintBtn = ref(true);
const printConfig = ref({});
const queryParams = ref({});
const isLoading = ref(false);

// ==================== Composables ====================
const { getTplTemplate, getDataSetData } = useTemplateLoader();
const { getValueByPath, getBindingValue, setControlValueList, splitDataForColumns } = useDataProcessor();
const { localForm, traverse, replaceImage: replaceImageFn } = useImageProcessor();
const { 
  canvasInstanceMap, 
  handleTemplateGroupsRender, 
  cleanupInstances 
} = useCanvasRenderer();
const { executePrint } = usePrinter();
const { uploadPrintRecords } = usePrintRecordUploader();

// ==================== 核心方法 ====================

/**
 * 打开弹窗并初始化编辑器
 * @param {Object} config - 打印配置 { projectCode, token, baseUrl, model, title, showPrintBtn }
 * @param {Object} params - 业务参数 { templateGroups, id }
 */
const open = (config = {}, params = {}) => {
  if (isLoading.value) {
    console.warn('编辑器正在初始化，请稍候...');
    return;
  }

  cleanupEditor();

  printConfig.value = {
    projectCode: config.projectCode || 'area-lis',
    baseUrl: config.baseUrl || localStorage.getItem('API_URL') || import.meta.env.VITE_APP_BASE_API,
    token: config.token,
    model: config.model || 'preview'
  };

  // 设置标题和打印按钮显示状态
  dialogTitle.value = config.title || '打印预览';
  showPrintBtn.value = config.showPrintBtn !== false;

  queryParams.value = params;
  dialogVisible.value = true;

  nextTick(() => {
    initEditor();
  });
};

/**
 * 初始化编辑器
 */
const initEditor = async () => {
  if (isLoading.value) {
    console.warn('编辑器正在初始化中...');
    return;
  }

  isLoading.value = true;

  try {
    console.log('templatePrint组件接收到的printConfig：', printConfig.value);
    console.log('templatePrint组件接收到的queryParams：', queryParams.value);
    
    const { baseUrl, token, projectCode } = printConfig.value;
    const editorContainer = document.querySelector('.canvas-editor');
    
    if (!editorContainer) {
      throw new Error('编辑器容器不存在');
    }
    
    // 检查是否有 templateGroups
    if (!queryParams.value.templateGroups || Object.keys(queryParams.value.templateGroups).length === 0) {
      throw new Error('没有可渲染的模板数据');
    }
    
    // 创建 replaceImage 的包装函数，传入必要的依赖
    const replaceImageWrapper = (orgData, dataObj, fromDataSourceFlag) => {
      replaceImageFn(orgData, dataObj, fromDataSourceFlag, getBindingValue, getValueByPath);
    };
    
    // 渲染模板分组
    await handleTemplateGroupsRender({
      templateGroups: queryParams.value.templateGroups,
      baseUrl,
      token,
      projectCode,
      editorContainer,
      mainId: queryParams.value.id,
      getTplTemplate,
      getDataSetData,
      setControlValueList,
      traverse,
      replaceImage: replaceImageWrapper,
      splitDataForColumns
    });
    
  } catch (error) {
    console.error('初始化编辑器失败：', error);
    ElMessage.error(error.message || '加载模板失败');
  } finally {
    isLoading.value = false;
  }
};

/**
 * 打印（使用浏览器原生打印）
 */
const handlePrint = async () => {
  await executePrint(canvasInstanceMap.value, handleAfterPrint);
};

/**
 * 打印完成后的回调（批量上传）
 */
const handleAfterPrint = async () => {
  await uploadPrintRecords(canvasInstanceMap.value);
};

/**
 * 清理编辑器实例和 DOM
 */
const cleanupEditor = () => {
  cleanupInstances();
  
  const editorContainer = document.querySelector('.canvas-editor');
  if (editorContainer) {
    editorContainer.innerHTML = '';
  }
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  cleanupEditor();
  dialogVisible.value = false;
  dialogTitle.value = '打印预览';
  showPrintBtn.value = true;
  isLoading.value = false;
  printConfig.value = {};
  queryParams.value = {};
};

// ==================== 暴露方法 ====================
defineExpose({
  open
});
</script>

<style scoped lang="scss">
.template-print-container {
  display: flex;
  flex-direction: column;
  min-height: 20vh;
  max-height: 65vh;

  .toolbar {
    padding: 10px 0;
    border-bottom: 1px solid #e4e7ed;
    margin-bottom: 10px;
  }

  .canvas-editor-wrapper {
    flex: 1;
    overflow: auto;
  }
}
</style>
