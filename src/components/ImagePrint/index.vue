<!--
 * @Description: 图片/PDF 打印预览组件
 * - 支持多图片分页打印和预览
 * - 支持单个/多个 PDF 预览（自动合并）
 * - 使用 iframe 隔离打印环境
-->
<template>
  <!-- 图片预览弹窗 -->
  <el-dialog v-model="previewVisible" :title="previewTitle" width="860px" top="5vh" destroy-on-close class="image-print-preview-dialog">
    <div class="preview-container">
      <div v-for="(url, index) in previewImages" :key="index" class="preview-page">
        <img :src="url" alt="报告图片" class="preview-image" />
      </div>
    </div>
    <template #footer>
      <el-button @click="previewVisible = false">关 闭</el-button>
    </template>
  </el-dialog>

  <!-- PDF 预览弹窗 -->
  <el-dialog v-model="pdfPreviewVisible" :title="pdfPreviewTitle" width="60%" top="5vh" destroy-on-close class="pdf-print-preview-dialog" @close="handlePdfDialogClose">
    <div class="pdf-preview-wrapper">
      <!-- 自定义 PDF 工具栏 -->
      <div class="pdf-toolbar">
        <div class="toolbar-left">
          <span class="pdf-filename">{{ getPdfFilename() }}</span>
        </div>
        <div class="toolbar-right">
          <el-tooltip v-if="pdfPreviewShowPrintBtn" content="打印文件" placement="bottom">
            <el-button class="toolbar-btn" :icon="Printer" :loading="isPrintServicePrinting" @click="handlePrintFile" circle />
          </el-tooltip>
        </div>
      </div>

      <!-- PDF 预览区域 -->
      <div class="pdf-preview-container">
        <iframe v-if="pdfPreviewIframeSrc" :src="pdfPreviewIframeSrc" class="pdf-preview-iframe" frameborder="0"></iframe>
      </div>
    </div>
    <template #footer>
      <el-button @click="pdfPreviewVisible = false">关 闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref, nextTick } from "vue";
import { ElMessage } from "element-plus";
import { Printer } from "@element-plus/icons-vue";
import { usePrintRecordUploader } from "@/components/templatePrint/composables/usePrintRecordUploader";
import { usePrintService } from "@/components/PdfViewer/composables/usePrintService";
import { fetchPdfAsBase64 } from "./printFilePayload.js";
import { buildPdfPreviewIframeSrc, normalizePdfPreviewOptions } from "./pdfPreviewOptions.js";
import { printPdfUrlsByService } from "./printPdfService.js";

const emit = defineEmits(["pdfPrintSuccess"]);

/* ------------------------------------------------------------------ */
/*  状态                                                                */
/* ------------------------------------------------------------------ */
// 图片预览
const previewVisible = ref(false);
const previewImages = ref([]);
const previewTitle = ref("报告预览");

// PDF 预览
const pdfPreviewVisible = ref(false);
const mergedPdfUrl = ref("");
const pdfPreviewTitle = ref("报告预览");
const pdfPreviewShowPrintBtn = ref(true);
const pdfPreviewHideNativeToolbar = ref(false);
const pdfPreviewPrintContext = ref(null);
const pdfPreviewIframeSrc = computed(() => buildPdfPreviewIframeSrc(mergedPdfUrl.value, {
  showPrintBtn: pdfPreviewShowPrintBtn.value,
  hideNativeToolbar: pdfPreviewHideNativeToolbar.value
}));

// 打印服务状态
const isPrintServicePrinting = ref(false);
const PRINT_SERVICE_TYPE = "tpl-print";
// 引入 PDF 合并工具
const { mergePDFs } = usePrintRecordUploader();

const getCurrentPdfBase64 = () => fetchPdfAsBase64(mergedPdfUrl.value);

// 引入打印服务
const { printFile: printFileByService } = usePrintService(getCurrentPdfBase64);
/* ------------------------------------------------------------------ */
/*  工具函数                                                            */
/* ------------------------------------------------------------------ */
/**
 * 获取 PDF 文件名（从 URL 中提取）
 */
const getPdfFilename = () => {
  if (!mergedPdfUrl.value) return "";

  // 如果是 blob URL，返回默认名称
  if (mergedPdfUrl.value.startsWith("blob:")) {
    return pdfPreviewTitle.value || "报告文件.pdf";
  }

  // 从 URL 中提取文件名
  try {
    const url = new URL(mergedPdfUrl.value);
    const pathname = url.pathname;
    const filename = pathname.substring(pathname.lastIndexOf("/") + 1);
    return filename || "报告文件.pdf";
  } catch {
    return "报告文件.pdf";
  }
};

const getRawPdfPreviewOptions = (titleOrOptions, maybeOptions = {}) => {
  return typeof titleOrOptions === "object" && titleOrOptions !== null
    ? titleOrOptions
    : maybeOptions;
};

const waitForImgElements = (imgElements) => {
  return new Promise((resolve) => {
    if (!imgElements || imgElements.length === 0) {
      resolve();
      return;
    }
    let loadedCount = 0;
    const total = imgElements.length;
    const done = () => {
      loadedCount++;
      if (loadedCount >= total) resolve();
    };
    imgElements.forEach((img) => {
      if (img.complete && img.naturalWidth > 0) {
        done();
      } else {
        img.onload = done;
        img.onerror = done;
      }
    });
  });
};

/* ------------------------------------------------------------------ */
/*  图片功能                                                            */
/* ------------------------------------------------------------------ */
/**
 * 预览图片
 * @param {string[]} imageUrls - 图片 URL 数组
 * @param {string} [title] - 弹窗标题
 */
const preview = (imageUrls, title = "报告预览") => {
  if (!imageUrls || imageUrls.length === 0) {
    console.warn("没有可预览的图片");
    return;
  }
  previewImages.value = imageUrls;
  previewTitle.value = title;
  previewVisible.value = true;
};

/**
 * 打印图片
 * @param {string[]} imageUrls - 图片 URL 数组
 */
const print = async (imageUrls) => {
  if (!imageUrls || imageUrls.length === 0) {
    console.warn("没有可打印的图片");
    return;
  }

  console.log("准备打印图片数量:", imageUrls.length);

  // 创建隐藏的 iframe（不设置固定高度，让内容自适应）
  const iframe = document.createElement("iframe");
  iframe.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:210mm;border:none;";
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow.document;

  // 构建每张图片的 HTML（每页一张）
  const pagesHtml = imageUrls
    .map((url, index) => {
      const isLast = index === imageUrls.length - 1;
      return `<div class="print-page${isLast ? " last" : ""}">
            <img src="${url}" alt="打印图片" class="print-image" />
        </div>`;
    })
    .join("");

  doc.open();
  doc.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  @page { 
    margin: 0; 
    size: A4 portrait;
  }
  html, body { 
    margin: 0; 
    padding: 0; 
    width: 100%;
    height: auto;
  }
  .print-page {
    width: 100%;
    min-height: 297mm;
    page-break-after: always;
    page-break-inside: avoid;
  }
  .print-page.last {
    page-break-after: auto;
  }
  .print-image {
    display: block;
    max-width: 100%;
    max-height: 297mm;
    width: auto;
    height: auto;
    object-fit: contain;
  }
  @media print {
    .print-page {
      page-break-after: always;
      page-break-inside: avoid;
    }
    .print-page.last {
      page-break-after: auto;
    }
  }
</style>
</head>
<body>${pagesHtml}</body>
</html>`);
  doc.close();

  // 等待 iframe 内图片加载完成
  await nextTick();
  const imgs = doc.querySelectorAll("img");
  await waitForImgElements(Array.from(imgs));

  // 额外等待一帧，确保布局完成
  await new Promise((resolve) => setTimeout(resolve, 200));

  console.log("实际渲染的页面数:", doc.querySelectorAll(".print-page").length);

  // 触发 iframe 内打印
  iframe.contentWindow.focus();
  iframe.contentWindow.print();

  // 打印对话框关闭后移除 iframe
  const cleanup = () => {
    try {
      document.body.removeChild(iframe);
    } catch {}
  };
  iframe.contentWindow.addEventListener("afterprint", cleanup, { once: true });
  setTimeout(cleanup, 60000); // 最长保留 60s 兜底
};

/* ------------------------------------------------------------------ */
/*  PDF 功能                                                            */
/* ------------------------------------------------------------------ */
/**
 * 清理已创建的 Blob URL
 */
const handlePdfDialogClose = () => {
  if (mergedPdfUrl.value && mergedPdfUrl.value.startsWith("blob:")) {
    URL.revokeObjectURL(mergedPdfUrl.value);
  }
  mergedPdfUrl.value = "";
  pdfPreviewShowPrintBtn.value = true;
  pdfPreviewHideNativeToolbar.value = false;
  pdfPreviewPrintContext.value = null;
};

/* ------------------------------------------------------------------ */
/**
 * 打印文件 - 通过打印服务直接打印
 */
const handlePrintFile = async () => {
  if (isPrintServicePrinting.value) return;

  if (!mergedPdfUrl.value) {
    ElMessage.warning("没有可打印的文件");
    return;
  }

  isPrintServicePrinting.value = true;

  try {
    const result = await printFileByService(PRINT_SERVICE_TYPE);
    emit("pdfPrintSuccess", {
      result,
      context: pdfPreviewPrintContext.value
    });
    ElMessage.success("打印成功");
    console.log("打印结果:", result);
  } catch (e) {
    console.error("打印文件失败:", e);
    ElMessage.error("打印文件失败: " + (e.message || "未知错误"));
  } finally {
    isPrintServicePrinting.value = false;
  }
};
/**
 * 预览 PDF（单个）
 * @param {string} pdfUrl - PDF 文件 URL
 * @param {string} [title] - 弹窗标题
 */
const previewPdf = async (pdfUrl, title = "报告预览", options = {}) => {
  if (!pdfUrl) {
    console.warn("没有可预览的 PDF");
    return;
  }
  const previewOptions = normalizePdfPreviewOptions(title, options);
  const rawPreviewOptions = getRawPdfPreviewOptions(title, options);
  pdfPreviewHideNativeToolbar.value = rawPreviewOptions.hideNativeToolbar === true;
  pdfPreviewPrintContext.value = rawPreviewOptions.printContext ?? null;
  try {
    const blobUrl = await mergePDFs([pdfUrl]);
    mergedPdfUrl.value = blobUrl;
    pdfPreviewTitle.value = previewOptions.title;
    pdfPreviewShowPrintBtn.value = previewOptions.showPrintBtn;
    pdfPreviewVisible.value = true;
  } catch (e) {
    console.error("加载 PDF 失败:", e);
    // 降级：直接使用原始 URL
    mergedPdfUrl.value = pdfUrl;
    pdfPreviewTitle.value = previewOptions.title;
    pdfPreviewShowPrintBtn.value = previewOptions.showPrintBtn;
    pdfPreviewVisible.value = true;
  }
};

/* ------------------------------------------------------------------ */
/*  PDF 批量打印 - 合并多个 PDF 为单个文件展示                          */
/* ------------------------------------------------------------------ */
/**
 * 打印 PDF（支持批量，自动合并）
 * @param {string[]} pdfUrls - PDF 文件 URL 数组
 * @param {string} [title] - 弹窗标题
 */
const printPdf = async (pdfUrls, title = "报告预览", options = {}) => {
  if (!pdfUrls || pdfUrls.length === 0) {
    console.warn("没有可打印的 PDF");
    return;
  }

  console.log("准备打印 PDF 数量:", pdfUrls.length);
  const previewOptions = normalizePdfPreviewOptions(title, options);
  const rawPreviewOptions = getRawPdfPreviewOptions(title, options);
  pdfPreviewHideNativeToolbar.value = rawPreviewOptions.hideNativeToolbar === true;
  pdfPreviewPrintContext.value = rawPreviewOptions.printContext ?? null;

  try {
    // 合并所有 PDF 为单个文件
    const mergedUrl = await mergePDFs(pdfUrls);
    mergedPdfUrl.value = mergedUrl;
    pdfPreviewTitle.value = pdfUrls.length === 1 ? previewOptions.title : `${previewOptions.title}（共 ${pdfUrls.length} 份）`;
    pdfPreviewShowPrintBtn.value = previewOptions.showPrintBtn;
    pdfPreviewVisible.value = true;
  } catch (e) {
    console.error("合并 PDF 失败:", e);
    // 降级：使用第一个 PDF
    if (pdfUrls.length > 0) {
      mergedPdfUrl.value = pdfUrls[0];
      pdfPreviewTitle.value = previewOptions.title;
      pdfPreviewShowPrintBtn.value = previewOptions.showPrintBtn;
      pdfPreviewVisible.value = true;
    }
  }
};

const printPdfByService = async (pdfUrls) => {
  if (isPrintServicePrinting.value) return;

  if (!pdfUrls || pdfUrls.length === 0) {
    ElMessage.warning("没有可打印的 PDF");
    return;
  }

  isPrintServicePrinting.value = true;

  try {
    const result = await printPdfUrlsByService(pdfUrls, {
      mergePDFs,
      setPrintablePdfUrl: (url) => {
        mergedPdfUrl.value = url;
      },
      printFileByService,
      serviceType: PRINT_SERVICE_TYPE
    });
    ElMessage.success("打印成功");
    console.log("打印结果:", result.printResult);
    return result;
  } catch (e) {
    console.error("打印文件失败:", e);
    ElMessage.error("打印文件失败: " + (e.message || "未知错误"));
  } finally {
    isPrintServicePrinting.value = false;
  }
};

/* ------------------------------------------------------------------ */
/*  暴露方法                                                            */
/* ------------------------------------------------------------------ */
defineExpose({
  print, // 打印图片
  preview, // 预览图片
  printPdf, // 打印 PDF（支持批量，自动合并）
  previewPdf, // 预览 PDF（单个）
  printPdfByService // 通过 LIS 打印程序直接打印 PDF
});
</script>

<style scoped>
.preview-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  max-height: 75vh;
  overflow-y: auto;
  padding: 8px 0;
}

.preview-page {
  width: 100%;
  display: flex;
  justify-content: flex-start;
  background: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.preview-image {
  display: block;
  max-width: 100%;
  height: auto;
  object-fit: contain;
}

/* PDF 预览容器包装 */
.pdf-preview-wrapper {
  width: 100%;
  height: 75vh;
  display: flex;
  background: #525252;
  overflow: hidden;
  flex-direction: column;
}

/* PDF 工具栏样式 */
.pdf-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 16px;
  background: #323639;
  border-bottom: 1px solid #1e1e1e;
  flex-shrink: 0;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.pdf-filename {
  color: #e8eaed;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 400px;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.toolbar-btn {
  background: transparent;
  border-color: transparent;
  color: #e8eaed;
  width: 32px;
  height: 32px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toolbar-btn:hover {
  background: rgba(232, 234, 237, 0.08);
  border-color: transparent;
  color: #e8eaed;
}

.toolbar-btn:active,
.toolbar-btn:focus {
  background: rgba(232, 234, 237, 0.12);
  border-color: transparent;
  color: #e8eaed;
}

.toolbar-btn.is-loading {
  background: rgba(232, 234, 237, 0.08);
  border-color: transparent;
}

.pdf-preview-container {
  width: 100%;
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.pdf-preview-iframe {
  width: 100%;
  height: 100%;
  border: none;
}
/* 深色主题下的样式优化 */
:deep(.el-dialog__header) {
  padding: 16px 20px;
}

:deep(.el-dialog__body) {
  padding: 0;
}
</style>
