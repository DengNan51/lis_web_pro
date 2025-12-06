/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 样本采集 API
 */

import { http } from "@/api/index";

// ==================== 未采样 ====================

// 未采样-分页查询
export const ybcj_wcy_getTableList = (data) => {
  return http.request("post", "/sample/collect/uncollected/page", {
    data: data
  });
};

// 未采样-确认采样
export const ybcj_wcy_confirm = (data) => {
  return http.request("post", "/sample/collect/confirm", {
    data: data
  });
};

// 未采样-修改资料
export const ybcj_wcy_updateInfo = (data) => {
  return http.request("post", "/sample/collect/updateInfo", {
    data: data
  });
};

// ==================== 未采样列表 ====================

// 未采样列表-分页查询
export const ybcj_wcyList_getTableList = (data) => {
  return http.request("post", "/sample/collect/uncollected/list/page", {
    data: data
  });
};

// 未采样列表-采样确认
export const ybcj_wcyList_confirmSample = (data) => {
  return http.request("post", "/sample/collect/list/confirm", {
    data: data
  });
};

// 未采样列表-确认完毕
export const ybcj_wcyList_confirmComplete = (data) => {
  return http.request("post", "/sample/collect/list/complete", {
    data: data
  });
};

// 未采样列表-确认失败
export const ybcj_wcyList_confirmFail = (data) => {
  return http.request("post", "/sample/collect/list/fail", {
    data: data
  });
};

// 未采样列表-打印条码
export const ybcj_wcyList_printBarcode = (data) => {
  return http.request("post", "/sample/collect/list/printBarcode", {
    data: data
  });
};

// 未采样列表-重打条码
export const ybcj_wcyList_reprintBarcode = (data) => {
  return http.request("post", "/sample/collect/list/reprintBarcode", {
    data: data
  });
};

// 未采样列表-申请单
export const ybcj_wcyList_printApplication = (data) => {
  return http.request("post", "/sample/collect/list/printApplication", {
    data: data
  });
};

// ==================== 已采样 ====================

// 已采样-分页查询
export const ybcj_ycy_getTableList = (data) => {
  return http.request("post", "/sample/collect/collected/page", {
    data: data
  });
};

// 已采样-打印条码
export const ybcj_ycy_printBarcode = (data) => {
  return http.request("post", "/sample/collect/collected/printBarcode", {
    data: data
  });
};

// 已采样-重打条码
export const ybcj_ycy_reprintBarcode = (data) => {
  return http.request("post", "/sample/collect/collected/reprintBarcode", {
    data: data
  });
};

// 已采样-申请单
export const ybcj_ycy_printApplication = (data) => {
  return http.request("post", "/sample/collect/collected/printApplication", {
    data: data
  });
};

// ==================== 公共接口 ====================

// 获取科室列表
export const ybcj_getDeptList = (data) => {
  return http.request("post", "/pub/dept/list", {
    data: data
  });
};

// 获取病区列表
export const ybcj_getWardList = (data) => {
  return http.request("post", "/pub/ward/list", {
    data: data
  });
};

// 获取统计数据
export const ybcj_getStatistics = (data) => {
  return http.request("post", "/sample/collect/statistics", {
    data: data
  });
};

// ==================== 样本送检接口 ====================

// 未送检 - 获取列表
export const ybsj_wsj_getTableList = (data) => {
  return http.request("post", "/sample/delivery/unsent/list", {
    data: data
  });
};

// 未送检 - 送检完成
export const ybsj_wsj_confirmDelivery = (data) => {
  return http.request("post", "/sample/delivery/unsent/confirm", {
    data: data
  });
};

// 未送检 - 打包（打开弹窗）
export const ybsj_wsj_pack = (data) => {
  return http.request("post", "/sample/delivery/unsent/pack", {
    data: data
  });
};

// 未送检 - 运送单（打开弹窗）
export const ybsj_wsj_deliveryNote = (data) => {
  return http.request("post", "/sample/delivery/unsent/deliveryNote", {
    data: data
  });
};

// 未送检 - 取消送检
export const ybsj_wsj_cancelDelivery = (data) => {
  return http.request("post", "/sample/delivery/unsent/cancel", {
    data: data
  });
};

// 已送检 - 获取列表
export const ybsj_ysj_getTableList = (data) => {
  return http.request("post", "/sample/delivery/sent/list", {
    data: data
  });
};

// 已送检 - 查询
export const ybsj_ysj_search = (data) => {
  return http.request("post", "/sample/delivery/sent/search", {
    data: data
  });
};

// 已送检 - 刷新
export const ybsj_ysj_refresh = (data) => {
  return http.request("post", "/sample/delivery/sent/refresh", {
    data: data
  });
};

// 已送检 - 送检评价
export const ybsj_ysj_evaluate = (data) => {
  return http.request("post", "/sample/delivery/sent/evaluate", {
    data: data
  });
};

// 退回样本 - 获取列表
export const ybsj_ybth_getTableList = (data) => {
  return http.request("post", "/sample/delivery/returned/list", {
    data: data
  });
};

// 退回样本 - 确认
export const ybsj_ybth_confirm = (data) => {
  return http.request("post", "/sample/delivery/returned/confirm", {
    data: data
  });
};

// 退回样本 - 刷新
export const ybsj_ybth_refresh = (data) => {
  return http.request("post", "/sample/delivery/returned/refresh", {
    data: data
  });
};
