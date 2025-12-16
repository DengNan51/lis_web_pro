/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 样本采集 API
 */

import { http } from "@/api/index";

export const getDeptList = (data) => {
  return http.request("post", "/pub/dept/list", {
    data: data
  });
};
// el-tag 统计信息
export const public_tagColorAndCount = (data) => {
  return http.request("post", "/sample/collect/tagColorAndCount", {
    data: data
  });
};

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

// 退回样本 - 撤销退回
export const ybsj_ybth_cancelReturn = (data) => {
  return http.request("post", "/sample/delivery/returned/cancel", {
    data: data
  });
};

// 退回样本 - 重打条码
export const ybsj_ybth_reprintBarcode = (data) => {
  return http.request("post", "/sample/delivery/returned/reprintBarcode", {
    data: data
  });
};

// 退回样本 - 作废条码
export const ybsj_ybth_invalidBarcode = (data) => {
  return http.request("post", "/sample/delivery/returned/invalidBarcode", {
    data: data
  });
};
// ==================== 样本签收接口 ====================

// 未签收 - 获取列表
export const ybqs_wqs_getTableList = (data) => {
  return http.request("post", "/sample/receive/unreceived/list", {
    data: data
  });
};

// 未签收 - 确认签收
export const ybqs_wqs_confirmReceive = (data) => {
  return http.request("post", "/sample/receive/unreceived/confirm", {
    data: data
  });
};

// 未签收列表 - 获取列表
export const ybqs_wqsList_getTableList = (data) => {
  return http.request("post", "/sample/receive/unreceived/list/page", {
    data: data
  });
};

// 未签收列表 - 转至签收
export const ybqs_wqsList_transferReceive = (data) => {
  return http.request("post", "/sample/receive/unreceived/transfer", {
    data: data
  });
};

// 未签收列表 - 打开
export const ybqs_wqsList_open = (data) => {
  return http.request("post", "/sample/receive/unreceived/open", {
    data: data
  });
};

// 未签收列表 - 选框
export const ybqs_wqsList_checkbox = (data) => {
  return http.request("post", "/sample/receive/unreceived/checkbox", {
    data: data
  });
};

// 签收未发放 - 获取列表
export const ybqs_qswff_getTableList = (data) => {
  return http.request("post", "/sample/receive/received/unfilled/list", {
    data: data
  });
};

// 签收未发放 - 分类
export const ybqs_qswff_category = (data) => {
  return http.request("post", "/sample/receive/received/unfilled/category", {
    data: data
  });
};

// 签收未发放 - 打开
export const ybqs_qswff_open = (data) => {
  return http.request("post", "/sample/receive/received/unfilled/open", {
    data: data
  });
};

// 签收未发放 - 试管架
export const ybqs_qswff_tubeRack = (data) => {
  return http.request("post", "/sample/receive/received/unfilled/tubeRack", {
    data: data
  });
};

// 签收未发放 - 送达确认
export const ybqs_qswff_deliveryConfirm = (data) => {
  return http.request("post", "/sample/receive/received/unfilled/deliveryConfirm", {
    data: data
  });
};

// 签收未发放 - 退回样本
export const ybqs_qswff_returnSample = (data) => {
  return http.request("post", "/sample/receive/received/unfilled/returnSample", {
    data: data
  });
};

// 已发放 - 获取列表
export const ybqs_yff_getTableList = (data) => {
  return http.request("post", "/sample/receive/filled/list", {
    data: data
  });
};

// 已发放 - 查询
export const ybqs_yff_search = (data) => {
  return http.request("post", "/sample/receive/filled/search", {
    data: data
  });
};

// 已发放 - 打开
export const ybqs_yff_open = (data) => {
  return http.request("post", "/sample/receive/filled/open", {
    data: data
  });
};

// 已发放 - 退回样本
export const ybqs_yff_returnSample = (data) => {
  return http.request("post", "/sample/receive/filled/returnSample", {
    data: data
  });
};

// 外送样本 - 获取列表
export const ybqs_wsyb_getTableList = (data) => {
  return http.request("post", "/sample/receive/external/list", {
    data: data
  });
};

// 外送样本 - 重打条码
export const ybqs_wsyb_reprintBarcode = (data) => {
  return http.request("post", "/sample/receive/external/reprintBarcode", {
    data: data
  });
};

// 外送样本 - 退回标本
export const ybqs_wsyb_returnSample = (data) => {
  return http.request("post", "/sample/receive/external/returnSample", {
    data: data
  });
};

// 退回样本 - 获取列表
export const ybqs_thyb_getTableList = (data) => {
  return http.request("post", "/sample/receive/returned/list", {
    data: data
  });
};

// 退回样本 - 重打条码
export const ybqs_thyb_reprintBarcode = (data) => {
  return http.request("post", "/sample/receive/returned/reprintBarcode", {
    data: data
  });
};

// 退回样本 - 确认退回
export const ybqs_thyb_confirmReturn = (data) => {
  return http.request("post", "/sample/receive/returned/confirm", {
    data: data
  });
};

// 退回样本 - 撤销退回
export const ybqs_thyb_cancelReturn = (data) => {
  return http.request("post", "/sample/receive/returned/cancel", {
    data: data
  });
};
