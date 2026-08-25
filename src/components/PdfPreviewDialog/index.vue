<template>
  <el-dialog v-model="visible" :title="title" width="900px" top="3vh" destroy-on-close class="pdf-preview-dialog">
    <div class="pdf-preview-dialog__body">
      <div v-if="showPrintBtn" class="pdf-preview-dialog__toolbar">
        <el-button type="primary" :icon="Printer" :loading="isPrinting" @click="handlePrint">打印</el-button>
      </div>

      <iframe v-if="pdfIframeSrc" :src="pdfIframeSrc" class="pdf-preview-dialog__iframe" frameborder="0"></iframe>
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import { Printer } from "@element-plus/icons-vue";
import { usePrintService } from "@/components/PdfViewer/composables/usePrintService";
import { fetchPdfAsBase64 } from "@/components/ImagePrint/printFilePayload.js";
import { buildPdfPreviewIframeSrc } from "@/components/ImagePrint/pdfPreviewOptions.js";
import { recordPrint } from "@/api/server/print";

const emit = defineEmits(["printSuccess"]);
const visible = ref(false);
const title = ref("报告预览");
const pdfUrl = ref("");
const reportId = ref();
const showPrintBtn = ref(false);
const isPrinting = ref(false);
const PRINT_SERVICE_TYPE = "tpl-print";

const getCurrentPdfBase64 = () => fetchPdfAsBase64(pdfUrl.value);
const { printFile: printFileByService } = usePrintService(getCurrentPdfBase64);

// 原生 PDF 工具栏固定关闭，只保留组件自定义的打印按钮。
const pdfIframeSrc = computed(() => buildPdfPreviewIframeSrc(pdfUrl.value, { showPrintBtn: false }));

const open = (options = {}) => {
  pdfUrl.value = options.pdfUrl;
  reportId.value = options.reportId;
  title.value = options.title || "报告预览";
  showPrintBtn.value = options.showPrintBtn == true;
  visible.value = true;
};

const handlePrint = async () => {
  if (isPrinting.value) {
    return;
  }

  isPrinting.value = true;

  try {
    await printFileByService(PRINT_SERVICE_TYPE);
    await recordPrint([reportId.value]);
    emit("printSuccess", reportId.value);
    ElMessage.success("打印成功");
  } catch (error) {
    console.error("PDF 打印失败:", error);
    ElMessage.error(error?.message || "PDF 打印失败");
  } finally {
    isPrinting.value = false;
  }
};

defineExpose({
  open
});
</script>

<style scoped>
.pdf-preview-dialog__body {
  display: flex;
  height: 80vh;
  flex-direction: column;
  background: #525252;
}

.pdf-preview-dialog__toolbar {
  display: flex;
  flex-shrink: 0;
  justify-content: flex-end;
  padding: 8px 12px;
  background: #323639;
}

.pdf-preview-dialog__iframe {
  width: 100%;
  min-height: 0;
  flex: 1;
  border: 0;
}
</style>
