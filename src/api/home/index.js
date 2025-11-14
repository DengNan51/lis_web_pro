// 首页
import { http } from "@/api/index";

//获取事前，事中智能审核概况
export const queryAuditInfo = (data) => {
    return http.request("post", "/main/index/queryAuditInfo", {
        data: data,
    });
};
//获取最近12个月的提醒趋势
export const queryAuditTrend = (data) => {
    return http.request("post", "/main/index/queryAuditTrend", {
        data: data,
    });
};
//获取科室情况
export const queryAuditDeptInfo = (data) => {
    return http.request("post", "/main/index/queryAuditDeptInfo", {
        data: data,
    });
};
//获取规则情况
export const queryRule = (data) => {
    return http.request("get", "/main/index/rule", {
        params: {},
    });
};








