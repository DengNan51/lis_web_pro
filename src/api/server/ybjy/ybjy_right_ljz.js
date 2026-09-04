/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-02-04 12:15:17
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-12 10:42:00
 * @FilePath: \lis_web\src\api\server\ybjy\ybjy_right_ljz.js
 * @Description: 样本检验-通用组-接口定义
 */
import { http } from "@/api/index";

// ==================== 一般结果 ====================

// 样本检验-通用-一般结果 列表 post /sampleProcess/item/list
export const ybjy_ty_ybjg_tableList = (data) => {
  return http.request("post", "/sampleProcess/item/list", {
    data: data
  });
};

// 样本检验-通用-一般结果 合并样本列表 post /sampleProcess/item/merge/list
export const ybjy_ty_ybjg_mergeTableList = (data) => {
  return http.request("post", "/sampleProcess/item/merge/list", {
    data: data
  });
};

// 样本检验-通用-一般结果 图片 post /sampleProcess/item/picture
export const ybjy_ty_ybjg_picture = (data) => {
  return http.request("post", "/sampleProcess/item/picture", {
    data: data
  });
};

// 样本检验-通用-一般结果 查询样本未添加项目 post /sampleProcess/item/unsetList
export const ybjy_ty_ybjg_unsetList = (data) => {
  return http.request("post", "/sampleProcess/item/unsetList", {
    data: data
  });
};
// 样本检验-微生物查询项目 post /sampleProcess/item/batchItemList
export const ybjy_query_wsw_unsetList = (data) => {
  return http.request("post", "/sampleProcess/item/batchItemList", {
    data: data
  });
};

// 样本检验-通用-一般结果 新增项目 post /sampleProcess/item/add
export const ybjy_ty_ybjg_addItem = (data) => {
  return http.request("post", "/sampleProcess/item/add", {
    data: data
  });
};

// 样本检验-通用-一般结果 保存前分析参考值 post /sampleProcess/item/analyzeRef
export const ybjy_ty_ybjg_analyzeRef = (data) => {
  return http.request("post", "/sampleProcess/item/analyzeRef", {
    data: data
  });
};

// 样本检验-通用-一般结果 删除项目 post /sampleProcess/item/delete
export const ybjy_ty_ybjg_deleteItem = (data) => {
  return http.request("post", "/sampleProcess/item/delete", {
    data: data
  });
};

// 样本检验-通用-一般结果 编辑保存 post /sampleProcess/item/save
export const ybjy_ty_ybjg_save = (data) => {
  return http.request("post", "/sampleProcess/item/save", {
    data: data
  });
};

// 样本检验-通用-一般结果 保存顺序 post /sampleProcess/item/saveSort
export const ybjy_ty_ybjg_saveSort = (data) => {
  return http.request("post", "/sampleProcess/item/saveSort", {
    data: data
  });
};

// ==================== 项目处理-危急值处理 ====================

// 样本检验-通用-项目处理 危急值报告列表 post /sampleProcess/item/itemProcess/critical/list
export const ybjy_ty_xmcl_wjzList = (data) => {
  return http.request("post", "/sampleProcess/item/itemProcess/critical/list", {
    data: data
  });
};

// 样本检验-微生物-项目处理 危急值报告列表 post /sampleProcess/microItem/itemProcess/critical/list
export const ybjy_ty_xmcl_wjzMicroList = (data) => {
  return http.request("post", "/sampleProcess/microItem/itemProcess/critical/list", {
    data: data
  });
};

// 样本检验-通用-项目处理 危急值发送 post /sampleProcess/item/itemProcess/critical/sent
export const ybjy_ty_xmcl_wjzSent = (data) => {
  return http.request("post", "/sampleProcess/item/itemProcess/critical/sent", {
    data: data
  });
};

// 样本检验-微生物-项目处理 危急值发送 post /sampleProcess/microItem/itemProcess/critical/sent
export const ybjy_ty_xmcl_wjzMicroSent = (data) => {
  return http.request("post", "/sampleProcess/microItem/itemProcess/critical/sent", {
    data: data
  });
};

// 样本检验-通用-项目处理 电话通知登记列表 post /sampleProcess/item/itemProcess/critical/phoneNoticeList
export const ybjy_ty_xmcl_dhtzList = (data) => {
  return http.request("post", "/sampleProcess/item/itemProcess/critical/phoneNoticeList", {
    data: data
  });
};

// 样本检验-微生物-项目处理 电话通知登记列表 post /sampleProcess/microItem/itemProcess/critical/phoneNoticeList
export const ybjy_ty_xmcl_dhtzMicroList = (data) => {
  return http.request("post", "/sampleProcess/microItem/itemProcess/critical/phoneNoticeList", {
    data: data
  });
};

// 样本检验-通用-项目处理 电话通知登记 post /sampleProcess/item/itemProcess/critical/phoneNotice
export const ybjy_ty_xmcl_dhtz = (data) => {
  return http.request("post", "/sampleProcess/item/itemProcess/critical/phoneNotice", {
    data: data
  });
};

// 样本检验-微生物-项目处理 电话通知登记 post /sampleProcess/microItem/itemProcess/critical/phoneNotice
export const ybjy_ty_xmcl_dhtzMicro = (data) => {
  return http.request("post", "/sampleProcess/microItem/itemProcess/critical/phoneNotice", {
    data: data
  });
};

// ==================== 项目处理 ====================

// 样本检验-通用-项目处理 选中项目复查 post /sampleProcess/item/itemProcess/itemRecheck
export const ybjy_ty_xmcl_itemRecheck = (data) => {
  return http.request("post", "/sampleProcess/item/itemProcess/itemRecheck", {
    data: data
  });
};

// 样本检验-通用-项目处理 选中项目取消复查 post /sampleProcess/item/itemProcess/itemRecheck/undo
export const ybjy_ty_xmcl_itemRecheckUndo = (data) => {
  return http.request("post", "/sampleProcess/item/itemProcess/itemRecheck/undo", {
    data: data
  });
};

// 样本检验-通用-项目处理 选中项目取消核收 post /labReport/cancelAcceptItem
export const ybjy_ty_xmcl_cancelAcceptItem = (data) => {
  return http.request("post", "/labReport/cancelAcceptItem", {
    data: data
  });
};

// 样本检验-通用-项目处理 选中项目换组复查 post /labReport/recheckItems
export const ybjy_ty_xmcl_recheckItems = (data) => {
  return http.request("post", "/labReport/recheckItems", {
    data: data
  });
};

// 样本检验-通用-项目处理 整单复查 post /sampleProcess/item/itemProcess/sampleRecheck
export const ybjy_ty_xmcl_sampleRecheck = (data) => {
  return http.request("post", "/sampleProcess/item/itemProcess/sampleRecheck", {
    data: data
  });
};

// 样本检验-通用-项目处理 取消整单复查 post /sampleProcess/item/itemProcess/sampleRecheck/undo
export const ybjy_ty_xmcl_sampleRecheckUndo = (data) => {
  return http.request("post", "/sampleProcess/item/itemProcess/sampleRecheck/undo", {
    data: data
  });
};

// 样本检验-通用-项目处理 整单双向重发 post /sampleProcess/item/itemProcess/bothRecheck
export const ybjy_ty_xmcl_bothRecheck = (data) => {
  return http.request("post", "/sampleProcess/item/itemProcess/bothRecheck", {
    data: data
  });
};

// 样本检验-通用-项目处理 空结果双向重发 post /sampleProcess/item/itemProcess/emptyItemRecheck
export const ybjy_ty_xmcl_emptyItemRecheck = (data) => {
  return http.request("post", "/sampleProcess/item/itemProcess/emptyItemRecheck", {
    data: data
  });
};

// 样本检验-通用-项目处理 删除空结果项目 post /sampleProcess/item/itemProcess/deleteEmptyItem
export const ybjy_ty_xmcl_deleteEmptyItem = (data) => {
  return http.request("post", "/sampleProcess/item/itemProcess/deleteEmptyItem", {
    data: data
  });
};
// 样本检验-通用-一般结果 查询项目短语（项目 结果说明） post /sampleProcess/item/itemPhrases
export const ybjy_ty_ybjg_itemPhrases = (data) => {
  return http.request("post", "/sampleProcess/item/itemPhrases", {
    data: data
  });
};

//样本检验-一般结果-描述结果/审核意见 查询 post /sampleProcess/item/auditComment/get
export const ybjy_ty_ybjg_auditCommentGet = (data) => {
  return http.request("post", "/sampleProcess/item/auditComment/get", {
    data: data
  });
};
//样本检验-一般结果-描述结果/审核意见 保存 post /sampleProcess/item/auditComment/save
export const ybjy_ty_ybjg_auditCommentSave = (data) => {
  return http.request("post", "/sampleProcess/item/auditComment/save", {
    data: data
  });
};

// ==================== 相关医嘱报告 ====================

// 样本检验-通用-相关医嘱报告 列表 post /sampleProcess/item/report/list
export const ybjy_ty_xgyz_reportList = (data) => {
  return http.request("post", "/sampleProcess/item/report/list", {
    data: data
  });
};
//样本检验-通用-相关医嘱报告 报告结果 post /sampleProcess/item/report/resultList
export const ybjy_ty_xgyz_reportDetail = (data) => {
  return http.request("post", "/sampleProcess/item/report/resultList", {
    data: data
  });
};
//样本检验-通用-相关医嘱报告 药敏结果 post /sampleProcess/item/report/sensitivityList
export const ybjy_ty_xgyz_reportDetail_ym = (data) => {
  return http.request("post", "/sampleProcess/item/report/sensitivityList", {
    data: data
  });
};

// ==================== 历史对比 ====================

// 样本检验-通用-历史对比 列表数据查询 post /sampleProcess/item/history/list
export const ybjy_ty_lsdb_list = (data) => {
  return http.request("post", "/sampleProcess/item/history/list", {
    data: data
  });
};

// 样本检验-通用-历史对比 趋势图 post /sampleProcess/item/history/graphic
export const ybjy_ty_lsdb_graphic = (data) => {
  return http.request("post", "/sampleProcess/item/history/graphic", {
    data: data
  });
};
// 样本检验-通用-历史对比 获取查询时间范围  post /sampleProcess/item/history/graphic
export const ybjy_ty_lsdb_getDateRange = (data) => {
  return http.request("post", "/system/params/valueByCodeGroupId", {
    data: data
  });
};
//批量查系统参数
export const getGroupSystemCodesApi = (data) => {
  return http.request("post", "/system/params/listByTestGroup", {
    data: data
  });
};

// ==================== 本单仪器结果 ====================

// 样本检验-通用-本单仪器结果 列表 post /sampleProcess/item/sampleResult/list
export const ybjy_ty_bdyqjg_list = (data) => {
  return http.request("post", "/sampleProcess/item/sampleResult/list", {
    data: data
  });
};

// 样本检验-通用-本单仪器结果 采用结果 post /sampleProcess/item/sampleResult/use
export const ybjy_ty_bdyqjg_use = (data) => {
  return http.request("post", "/sampleProcess/item/sampleResult/use", {
    data: data
  });
};

// 样本检验-通用-本单仪器结果 采用结果并复检登记 post /sampleProcess/item/sampleResult/useAndMark
export const ybjy_ty_bdyqjg_useAndMark = (data) => {
  return http.request("post", "/sampleProcess/item/sampleResult/useAndMark", {
    data: data
  });
};

// 样本检验-通用-本单仪器结果 查询项目列表 post /sampleProcess/item/sampleResult/itemList
export const ybjy_ty_bdyqjg_itemList = (data) => {
  return http.request("post", "/sampleProcess/item/sampleResult/itemList", {
    data: data
  });
};

// ==================== 所有仪器结果 ====================

// 样本检验-通用-所有仪器结果 仪器样本列表 post /sampleProcess/item/instrument/list
export const ybjy_ty_syyqjg_list = (data) => {
  return http.request("post", "/sampleProcess/item/instrument/list", {
    data: data
  });
};

// 样本检验-通用-所有仪器结果 仪器项目结果列表 post /sampleProcess/item/instrument/itemList
export const ybjy_ty_syyqjg_itemList = (data) => {
  return http.request("post", "/sampleProcess/item/instrument/itemList", {
    data: data
  });
};
//样本检验-通用-所有仪器结果 查询检验组下的仪器 post /sampleProcess/item/instrument/instrumentList
export const ybjy_ty_syyqjg_instrumentList = (data) => {
  return http.request("post", "/sampleProcess/item/instrument/instrumentList", {
    data: data
  });
};
