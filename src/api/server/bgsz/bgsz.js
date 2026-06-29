import { http } from "@/api/index";

// 样本列表查询 get /lab-apply-log/sample
export const getSampleList = (data) => {
  return http.request("get", "/lab-apply-log/sample", {
    params: data
  });
};

// 日志列表查询 get /lab-apply-log
export const getLogList = (data) => {
  return http.request("get", "/lab-apply-log", {
    params: data
  });
};

// 根据样本ID查询日志 get /lab-apply-log/{labApplyId}
export const getLogBySampleId = (data) => {
  return http.request("get", `/lab-apply-log/${data.labApplyId}`, {
    params: {
      labReportId: data.reportId
    }
  });
};

// 获取申请明细项目详情 get /lab-apply-log/item/{labApplyId}
export const getLabApplyItemDetail = (data) => {
  return http.request("get", `/lab-apply-log/item/${data.labApplyId}`, {
    params: {
      labReportId: data.reportId
    }
  });
};

// TAT监控阶段明细 post /sampleCheck/tatMonitor/detail
export const getTatMonitorDetail = (data) => {
  return http.request("post", "/sampleCheck/tatMonitor/detail", {
    data
  });
};

// TAT监控列表 post /sampleCheck/tatMonitor/list
export const getTatMonitorList = (data) => {
  return http.request("post", "/sampleCheck/tatMonitor/list", {
    data
  });
};

// TAT节点 post /sampleCheck/tatMonitor/node
export const getTatMonitorNode = (data) => {
  return http.request("post", "/sampleCheck/tatMonitor/node", {
    data
  });
};

// TAT监控角标数量 post /sampleCheck/tatMonitor/count
export const getTatMonitorCount = (data) => {
  return http.request("post", "/sampleCheck/tatMonitor/count", {
    data
  });
};
