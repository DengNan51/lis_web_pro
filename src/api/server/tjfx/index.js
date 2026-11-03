import { http } from "@/api/index";

// 常量
export const constant_api = (data) => {
    return http.request("get", "/statistics/constant", { params: data });
};

// 采样列表
export const sample_page_api = (data) => {
    return http.request("get", "/statistics/sample-page", { params: data });
};

// 采样列表导出
export const sample_page_export_api = (data) => {
    return http.request("get", "/statistics/sample-page/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};


// 采样统计
export const sample_stat_api = (data) => {
    return http.request("get", "/statistics/sample-stat", { params: data });
};

// 采样统计导出
export const sample_stat_export_api = (data) => {
    return http.request("get", "/statistics/sample-stat/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};


// 外送列表
export const outside_page_api = (data) => {
    return http.request("get", "/statistics/outside-page", { params: data });
};

// 外送统计
export const outside_stat_api = (data) => {
    return http.request("get", "/statistics/outside-stat", { params: data });
};

// 外送列表导出
export const outside_page_export_api = (data) => {
    return http.request("get", "/statistics/outside-page/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 外送统计导出
export const outside_stat_export_api = (data) => {
    return http.request("get", "/statistics/outside-stat/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 退回样本列表
export const return_page_api = (data) => {
    return http.request("get", "/statistics/return-page", { params: data });
};

// 退回样本统计
export const return_stat_api = (data) => {
    return http.request("get", "/statistics/return-stat", { params: data });
};

// 退回样本列表导出
export const return_page_export_api = (data) => {
    return http.request("get", "/statistics/return-page/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 退回样本统计导出
export const return_stat_export_api = (data) => {
    return http.request("get", "/statistics/return-stat/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 危机值样本列表
export const critical_page_api = (data) => {
    return http.request("get", "/statistics/critical-page", { params: data });
};

// 危机值样本统计
export const critical_stat_api = (data) => {
    return http.request("get", "/statistics/critical-stat", { params: data });
};

// 危机值样本列表导出
export const critical_page_export_api = (data) => {
    return http.request("get", "/statistics/critical-page/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 危机值样本统计导出
export const critical_stat_export_api = (data) => {
    return http.request("get", "/statistics/critical-stat/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 项目结果分页列表
export const project_result_page_api = (data) => {
    return http.request("get", "/statistics/project-result-page", { params: data });
};

// 项目结果分页统计
export const project_result_stat_api = (data) => {
    return http.request("get", "/statistics/project-result-stat", { params: data });
};

// 项目结果分页列表导出
export const project_result_page_export_api = (data) => {
    return http.request("get", "/statistics/project-result-page/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 项目结果分页统计导出
export const project_result_stat_export_api = (data) => {
    return http.request("get", "/statistics/project-result-stat/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 项目量统计
export const project_count_stat_api = (data) => {
    return http.request("get", "/statistics/project-count-stat", { params: data });
};

// 项目量统计导出
export const project_count_stat_export_api = (data) => {
    return http.request("get", "/statistics/project-count-stat/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 检验项目统计
export const inspection_item_stat_api = (data) => {
    return http.request("get", "/statistics/inspection-item-stat", { params: data });
};

// 检验项目统计导出
export const inspection_item_stat_export_api = (data) => {
    return http.request("get", "/statistics/inspection-item-stat/export", {
        params: data,
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 病人类别统计
export const patient_category_stat_api = (data) => {
    return http.request("get", "/statistics/patient-category-stat", { params: data });
};

// 病人类别统计导出
export const patient_category_stat_export_api = (data) => {
    return http.request("get", "/statistics/patient-category-stat/export", {
        params: data,
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 审核医师工作量统计
export const review_doctor_stat_api = (data) => {
    return http.request("get", "/statistics/review-doctor-stat", { params: data });
};

// 审核医师工作量统计导出
export const review_doctor_stat_export_api = (data) => {
    return http.request("get", "/statistics/review-doctor-stat/export", {
        params: data,
        responseType: 'blob',
        skipAutoDownload: true
    });
};

// 样本列表
export const specimen_page_api = (data) => {
    return http.request("get", "/statistics/specimen-page", { params: data });
};

// 样本统计
export const specimen_stat_api = (data) => {
    return http.request("get", "/statistics/specimen-stat", { params: data });
};

// 样本列表导出
export const specimen_page_export_api = (data) => {
    return http.request("get", "/statistics/specimen-page/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// 样本统计导出
export const specimen_stat_export_api = (data) => {
    return http.request("get", "/statistics/pecimen-stat/export", { 
        params: data, 
        responseType: 'blob',
        skipAutoDownload: true  // 跳过拦截器自动下载
    });
};

// TAT时效分析时间节点
export const tat_monitor_time_node_api = (data) => {
    return http.request("post", "/statistics/tatMonitor/timeNode", {
        data
    });
};

// TAT明细分析
export const tat_monitor_detail_api = (data) => {
    return http.request("post", "/statistics/tatMonitor/detail", {
        data
    });
};
