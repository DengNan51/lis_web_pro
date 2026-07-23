/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 样本采集 API
 */

import { http } from "@/api/index";

//LabApplyStatus
// NOT_SAMPLED( value:"g"description:"未采样")
// 3 usages
// BARCODE_PRINTED( value:"1"description:"条码已打印")
// 3 usages
// CONFIRMED( value:"2"description:"条码已确认")SAMPLED( value:"3"，description:"已采样(未送检)")INTERNAL_SENT( value:"4",description:"内部已送检(未签收)")
// 5 usages
// 4 usages
// 4 usages
// EXTERNAL_SENT( value:"5"description:"外部已送检(未签收)")
// 3 usages
// RECEIVED( value:"6",description:"已签收"),
// 3 usages
// description:"已分发")DISTRIBUTED( value:"7",
// 5 usages
// RETURNED( value:"8"description:"已退回")
// 6 usages
// INVALIDATE( value:"9"description:"作废")
// 3 usages
// BARCODE NOT PRINTED( value: "10"description:"条码打印失败")
// 7 usages
// description:"检验中")IN_INSPECTION( value: "11".
// 3 usages
// FIRST_REVIEW( value:"12",description:"初审")
// 3 usages
// description:"复审");SECOND_REVIEW( value:"13")
//样本送检-SAMPLED("3", "已采样"),INTERNAL_SENT("4", "内部送检"),RETURNED("8", "已退回")
export const ybsj_getTableListByStatus = (data) => {
  return http.request("post", "/labApply/List", {
    data: data
  });
};
//样本送检-内部送检完成
export const ybsj_internalSentComplete = (data) => {
  return http.request("post", "/labApply/internalSend", {
    data: data
  });
};
//样本送检-批量取消采样
export const ybcj_batchCancelSample = (data) => {
  return http.request("post", "/labApply/batchCancelSampling", {
    data: data
  });
};
//样本送检-批量作废
export const ybcj_batchInvalidate_zf = (data) => {
  return http.request("post", "/labApply/batchInvalidate", {
    data: data
  });
};
// 作废-作废样本 sampleCollection/invalidateBarcode
export const ybsj_invalidateBarcode_zf = (data) => {
  return http.request("post", "/sampleCollection/invalidateBarcode", {
    data: data
  });
};

// 作废-作废条码弹窗列表
export const ybsj_getInvalidateBarcodeApplyInfo = (data) => {
  return http.request("post", "/sampleCollection/invalidateBarcode/applyInfo", {
    data: data
  });
};

// -----------------------------------------打包弹框要用到的接口
//样本送检-批量打包
export const ybcj_batchPackage_db = (data) => {
  return http.request("post", "/labApply/batchPackage", {
    data: data
  });
};
//样本送检-打包-根据条码查询包裹
export const ybsj_getPackageByBarcode = (data) => {
  return http.request("get", "/labApply/unpackByBarCode", {
    params: data
  });
};

// 获取服务器时间
export const ybsj_getServerTime = () => {
  return http.request("get", "/system/dict/serverTime");
};
//样本送检-打包-查询已达包列表
export const ybsj_getPackageList = (data) => {
  return http.request("post", "/labApply/packedList", {
    data: data
  });
};
//样本送检-打包-批量取消打包
export const ybsj_batchCancelPackage = (data) => {
  return http.request("post", "/labApply/batchCancelPackage", {
    data: data
  });
};

// -----------------------------------------
//样本送检-批量取消送检
export const ybcj_batchCancelSend = (data) => {
  return http.request("post", "/labApply/batchCancelSend", {
    data: data
  });
};
//样本送检-退回后重新送检 这个是在退回送检完成
export const ybcj_resendAfterReturn = (data) => {
  return http.request("post", "/labApply/resendAfterReturn", {
    data: data
  });
};
//样本采集-样本收集统计 （统计信息）
export const ybsj_statisticsCount = (data) => {
  return http.request("post", "/labApply/sendInspectionCount", {
    data: data
  });
};
