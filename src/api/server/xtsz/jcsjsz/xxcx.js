import { http } from "@/api/index";

// 查询 ESB 日志摘要分页信息
export const getEsbLogSummaryPage = (data) => {
  return http.request("post", "/esb/log/summary/page", {
    data: data
  });
};

// 查询 ESB 日志详情
export const getEsbLogDetail = (data) => {
  return http.request("post", `/esb/log/detail/${data.id}`, {});
};

// 查询 serviceType 枚举
export const getEsbLogServiceTypeList = () => {
  return http.request("post", "/esb/log/serviceType/list", {});
};
