import { http } from "@/api/index";

// 获取三方系统信息（条形打印）
export const getPrintConfigApi = (data) => {
    return http.request("post", "/esb/print/getTemplateInfo", { data });
};

// 更新条码已打印
export const updatePrintStatus = (data) => {
    return http.request("post", "/sampleCollection/printedBarcode", { data });
};