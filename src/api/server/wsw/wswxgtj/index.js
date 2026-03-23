import { http } from "@/api/index";

// 阳性标本统计
export const positive_sample_api = (data) => {
    return http.request("get", "/microbe/statistics/positive-sample", { params: data });
};

// 阳性率统计
export const positive_rate_api = (data) => {
    return http.request("get", "/microbe/statistics/positive-rate", { params: data });
};

// 样本数量统计
export const sample_quantity_api = (data) => {
    return http.request("get", "/microbe/statistics/sample-size", { params: data });
};

// 细菌占比统计
export const bacteria_detection_api = (data) => {
    return http.request("get", "/microbe/statistics/germ-ratio", { params: data });
};

// 细菌耐药率统计
export const bacteria_resistance_api = (data) => {
    return http.request("get", "/microbe/statistics/germ-resistance", { params: data });
};

// 涂片结果统计
export const smear_result_api = (data) => {
    return http.request("get", "/microbe/statistics/smear", { params: data });
};

// 抗生素试验数量统计
export const antibiotic_test_api = (data) => {
    return http.request("get", "/microbe/statistics/antibiotic-size", { params: data });
};

// 抗生素敏感耐药统计
export const antibiotic_sensitivity_api = (data) => {
    return http.request("get", "/microbe/statistics/antibiotic-resistance", { params: data });
};

// 多重耐药明细统计
export const resistance_detail_api = (data) => {
    return http.request("get", "/microbe/statistics/resistance-details", { params: data });
};

// 实验类型下拉获取
export const experiment_type_api = () => {
    return http.request("get", "/microbe/statistics/constant");
};
