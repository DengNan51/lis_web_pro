<template>
  <!-- 弹窗模式 -->
  <el-dialog
    v-if="!isSilentMode"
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

  <!-- 静默模式：渲染在屏幕外，不可见但可正常渲染 Canvas -->
  <div
    v-else
    class="silent-print-container"
    v-loading="isLoading"
    element-loading-text="正在准备打印..."
  >
    <div class="canvas-editor-wrapper">
      <div class="canvas-editor"></div>
    </div>
  </div>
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
const isSilentMode = ref(false);   // 是否静默模式（不显示弹窗）
const silentAction = ref('print'); // 静默行为：'print' 调起浏览器打印 | 'upload' 只截图上传
const uploadPrintRecord = ref(true); // 是否上传打印记录
const uploadPushHis = ref(true);   // 上传成功后是否回传 HIS
let resolveOpenPromise = null;

// ==================== Composables ====================
const { getTplTemplate, getDataSetData } = useTemplateLoader();
const { getValueByPath, getBindingValue, setControlValueList } = useDataProcessor();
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
 * @param {Object} config - 打印配置
 *   - projectCode {String}  项目代码
 *   - token       {String}  认证 token
 *   - baseUrl     {String}  接口 baseUrl
 *   - model       {String}  模式 'print' | 'preview'
 *   - title       {String}  弹窗标题（弹窗模式有效）
 *   - showPrintBtn {Boolean} 是否显示打印按钮（弹窗模式有效）
 *   - silent      {Boolean} 是否静默模式，默认 false
 *   - silentAction {String} 静默行为 'print'（调起浏览器打印）| 'upload'（只截图上传），默认 'print'
 *   - uploadPrintRecord {Boolean} 是否上传打印记录，默认 true
 *   - uploadPushHis {Boolean} 上传成功后是否回传 HIS，默认 true
 * @param {Object} params - 业务参数 { templateGroups, id }
 */
const open = (config = {}, params = {}) => {
  if (isLoading.value) {
    console.warn('编辑器正在初始化，请稍候...');
    return Promise.resolve(null);
  }

  cleanupEditor();

  // 静默模式设置
  isSilentMode.value = config.silent === true;
  silentAction.value = config.silentAction || 'print';
  uploadPrintRecord.value = config.uploadPrintRecord !== false;
  uploadPushHis.value = config.uploadPushHis !== false;

  printConfig.value = {
    projectCode: config.projectCode || 'area-lis',
    baseUrl: config.baseUrl || localStorage.getItem('API_URL') || import.meta.env.VITE_APP_BASE_API,
    token: config.token,
    model: config.model || 'preview'
  };

  // 弹窗模式：设置标题和打印按钮
  dialogTitle.value = config.title || '打印预览';
  showPrintBtn.value = config.showPrintBtn !== false;

  queryParams.value = params;
  dialogVisible.value = true;

  nextTick(() => {
    initEditor();
  });

  return new Promise((resolve) => {
    resolveOpenPromise = resolve;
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
      searchParams: queryParams.value.searchParams || {},
      getTplTemplate,
      getDataSetData,
      setControlValueList,
      traverse,
      replaceImage: replaceImageWrapper
    });

    // 静默模式：渲染完成后根据 silentAction 自动执行
    if (isSilentMode.value) {
      await nextTick(); // 确保 DOM 完全更新

      if (silentAction.value === 'upload') {
        // 只截图上传，不调起浏览器打印
        console.log('🖨️ 静默模式 [upload]：渲染完成，直接上传图片');
        const uploadRes = await handleAfterPrint();
        resolveOpenPromise?.(uploadRes);
        resolveOpenPromise = null;
        handleClose();
      } else {
        // 默认：调起浏览器打印
        console.log('🖨️ 静默模式 [print]：渲染完成，自动触发浏览器打印');
        await handlePrint();
        // 启用打印记录上传时，handlePrint 会等待 handleAfterPrint 完成
        // 打印对话框弹出后延迟关闭容器
        setTimeout(() => {
          handleClose();
          resolveOpenPromise?.(null);
          resolveOpenPromise = null;
        }, 500);
      }
    } else {
      resolveOpenPromise?.(null);
      resolveOpenPromise = null;
    }

  } catch (error) {
    console.error('初始化编辑器失败：', error);
    ElMessage.error(error.message || '加载模板失败');
    resolveOpenPromise?.(null);
    resolveOpenPromise = null;
    // 静默模式下出错也要关闭，避免残留容器
    if (isSilentMode.value) {
      handleClose();
    }
  } finally {
    isLoading.value = false;
  }
};

/**
 * 打印（使用浏览器原生打印）
 */
const handlePrint = async () => {
  const afterPrint = uploadPrintRecord.value ? handleAfterPrint : null;
  await executePrint(canvasInstanceMap.value, afterPrint);
};

/**
 * 打印完成后的回调（批量上传）
 */
const handleAfterPrint = async () => {
  if (!uploadPrintRecord.value) return null;

  return await uploadPrintRecords(canvasInstanceMap.value, {
    pushHis: uploadPushHis.value
  });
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
  isSilentMode.value = false;   // 重置静默模式
  silentAction.value = 'print'; // 重置静默行为
  uploadPrintRecord.value = true; // 重置打印记录上传设置
  uploadPushHis.value = true;   // 重置上传后回传 HIS 设置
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

/**
 * 静默打印容器
 * - position + left: -9999px 将其移出视口，但 DOM 仍完整渲染，Canvas 可正常绘制
 * - 不使用 visibility: hidden / display: none，避免 Canvas 尺寸为 0 导致截图空白
 * - opacity: 0 只是作为额外保险，不影响 Canvas 渲染
 */
.silent-print-container {
  position: fixed;
  left: -9999px;
  top: 0;
  width: 1000px;
  opacity: 0;
  pointer-events: none;
  z-index: -1;

  .canvas-editor-wrapper {
    width: 100%;
  }
}
</style>
