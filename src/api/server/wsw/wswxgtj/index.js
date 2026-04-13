import { http } from "@/api/index";

// 阳性标本统计
export const positive_sample_api = (data) => {
    return http.request("get", "/microbe/statistics/positive-sample", { params: data });
};

// 阳性标本统计导出
export const positive_sample_export_api = (data) => {
    return http.request("get", "/microbe/statistics/positive-sample/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 阳性率统计
export const positive_rate_api = (data) => {
    return http.request("get", "/microbe/statistics/positive-rate", { params: data });
};

// 阳性率统计导出
export const positive_rate_export_api = (data) => {
    return http.request("get", "/microbe/statistics/positive-rate/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 样本数量统计
export const sample_quantity_api = (data) => {
    return http.request("get", "/microbe/statistics/sample-size", { params: data });
};

// 样本数量统计导出
export const sample_quantity__export_api = (data) => {
    return http.request("get", "/microbe/statistics/sample-size/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 细菌占比统计
export const bacteria_detection_api = (data) => {
    return http.request("get", "/microbe/statistics/germ-ratio", { params: data });
};

// 细菌占比统计导出
export const bacteria_detection__export_api = (data) => {
    return http.request("get", "/microbe/statistics/germ-ratio/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 细菌耐药率统计
export const bacteria_resistance_api = (data) => {
    return http.request("get", "/microbe/statistics/germ-resistance", { params: data });
};

// 细菌耐药率统计导出
export const bacteria_resistance__export_api = (data) => {
    return http.request("get", "/microbe/statistics/germ-resistance/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 涂片结果统计
export const smear_result_api = (data) => {
    return http.request("get", "/microbe/statistics/smear", { params: data });
};

// 涂片结果统计导出
export const smear_result__export_api = (data) => {
    return http.request("get", "/microbe/statistics/smear/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 抗生素试验数量统计
export const antibiotic_test_api = (data) => {
    return http.request("get", "/microbe/statistics/antibiotic-size", { params: data });
};

// 抗生素试验数量统计导出
export const smear_result__export__export_api = (data) => {
    return http.request("get", "/microbe/statistics/antibiotic-size/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 抗生素敏感耐药统计
export const antibiotic_sensitivity_api = (data) => {
    return http.request("get", "/microbe/statistics/antibiotic-resistance", { params: data });
};

// 抗生素敏感耐药统计导出
export const antibiotic_sensitivity__export_api = (data) => {
    return http.request("get", "/microbe/statistics/antibiotic-resistance/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 多重耐药明细统计
export const resistance_detail_api = (data) => {
    return http.request("get", "/microbe/statistics/resistance-details", { params: data });
};

// 多重耐药明细统计导出
export const resistance_detail_export_api = (data) => {
    return http.request("get", "/microbe/statistics/resistance-details/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 实验类型下拉获取
export const experiment_type_api = () => {
    return http.request("get", "/microbe/statistics/constant");
};
