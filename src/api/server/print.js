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

// 更新模板打印
export const updateTemplatePrintStatus = (data) => {
    return http.request("post", "/labReport/uploadReport", { data });
};

// 报告传his
export const reportPassInHIS = (data) => {
    return http.request("post", '/labReport/batchPushReport', { data })
}

// 保存质控charts图
export const saveZkCharts = (data) => {
    return http.request('post', '/qcComparison/saveChart', { data })
}
