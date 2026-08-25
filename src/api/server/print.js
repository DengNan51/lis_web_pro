import { http } from "@/api/index";
import { h } from "vue";

// 获取三方系统信息（条形打印）
export const getPrintConfigApi = (data) => {
    return http.request("post", "/esb/print/getTemplateInfo", { data });
};

// 更新条码已打印
export const updatePrintStatus = (data) => {
    return http.request("post", "/sampleCollection/printedBarcode", { data });
};

// 确认前更新打印状态（确认条码/确认采样前调用）
export const updatePrintStatusBeforeConfirm = (data) => {
    return http.request("post", "/sampleCollection/updatePrintStatus", { data });
};

// 更新模板打印
export const updateTemplatePrintStatus = (data) => {
    return http.request("post", "/labReport/uploadReport", { data });
};

// 清除已有报告URL，供前端重新生成报告
export const regenerateReport = (data) => {
    return http.request("post", "/labReport/regenerateReport", { data });
};

// 报告传his
export const reportPassInHIS = (data) => {
    return http.request("post", '/labReport/batchPushReport', { data })
}

// 根据报告ID列表查询报告简要信息
export const getLabReportSimpleList = (data) => {
    return http.request("post", "/labReport/simple/list", { data });
};

// 根据报告ID生成打印版报告
export const generateLandscapePrint = (data) => {
    return http.request("post", "/labReport/generateLandscapePrint", { data });
};

// 根据当前行内容生成临时报告 PDF
export const renderPdf = (data) => {
    return http.request("post", "/labReport/renderPdf", { data });
};

// 记录报告正式打印
export const recordPrint = (data) => {
    return http.request("post", "/labReport/recordPrint", { data });
};

// 保存质控charts图
export const saveZkCharts = (data) => {
    return http.request('post', '/qcComparison/saveChart', { data })
}
