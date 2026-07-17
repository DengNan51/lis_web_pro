import { getFirstUploadReportUrl } from "../../../components/templatePrint/composables/reportUploadResult.js";

const isSuccessResponse = (response) => response?.code === 0 || response?.code === 200;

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

export const resolvePrintableReportUrl = async (sampleData, deps = {}) => {
  const { generateLandscapePrint } = deps;
  const reportId = sampleData?.id;

  if (reportId === undefined || reportId === null || reportId === "") {
    throw new Error("缺少报告ID");
  }

  if (typeof generateLandscapePrint !== "function") {
    throw new Error("缺少打印版报告生成方法");
  }

  const response = await generateLandscapePrint({ reportId });

  if (!isSuccessResponse(response)) {
    throw new Error(response?.message || response?.msg || "生成打印版报告失败");
  }

  const printReportUrl = typeof response?.data?.printReportUrl === "string"
    ? response.data.printReportUrl.trim()
    : response?.data?.printReportUrl;

  if (!printReportUrl) {
    throw new Error("生成打印版报告失败，未获取到打印版 PDF 地址");
  }

  return {
    reportId: response?.data?.reportId ?? reportId,
    reportUrl: response?.data?.reportUrl || "",
    printReportUrl,
    source: "generated-print"
  };
};
