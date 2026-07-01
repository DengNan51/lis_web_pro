import { getFirstUploadReportUrl } from "../../../components/templatePrint/composables/reportUploadResult.js";

export const createPrintPreviewUploadOptions = (sampleData) => ({
  rowData: sampleData,
  silent: true,
  silentAction: "upload",
  uploadPushHis: false,
  showLoading: true,
  loadingText: "正在生成报告预览...",
  idField: "id"
});

export const resolvePrintPreviewReportUrl = async (sampleData, deps = {}) => {
  const { openTemplatePrint } = deps;
  const existingReportUrl = typeof sampleData?.reportUrl === "string"
    ? sampleData.reportUrl.trim()
    : sampleData?.reportUrl;

  if (existingReportUrl) {
    return {
      reportUrl: existingReportUrl,
      source: "existing"
    };
  }

  if (typeof openTemplatePrint !== "function") {
    throw new Error("缺少报告生成方法");
  }

  const sampleId = sampleData?.id;
  const uploadResponse = await openTemplatePrint(createPrintPreviewUploadOptions(sampleData));
  const reportUrl = getFirstUploadReportUrl(uploadResponse, sampleId);

  if (!reportUrl) {
    throw new Error("报告生成失败，未获取到 PDF 地址");
  }

  return {
    reportUrl,
    source: "generated"
  };
};
