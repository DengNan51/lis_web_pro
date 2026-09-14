/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 样本采集 API
 */

import { http } from "@/api/index";



//样本采集-样本采集查询   （根据条码号查详情）
export const ybcj_getTableListByBarcode = (data) => {
  return http.request("post", "/sampleCollection/pageSimpleList", {
    data: data
  });
};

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

// 样本采集-调his get sampleCollection/fetchHisApplyInfo
export const ybcj_getSampleCollectionInfo = (data) => {
  return http.request("post", "/sampleCollection/fetchHisApplyInfo", {
    data: data
  });
};

//样本采集-样本采集分页查询   
export const ybcj_getTableListByStatus = (data) => {
  return http.request("post", "/sampleCollection/pageList", {
    data: data
  });
};

//样本采集-确认条码
export const ybcj_confirmBarcode_qrtm = (data) => {
  return http.request("post", "/sampleCollection/confirmBarcode", {
    data: data
  });
};
//样本采集-确认采样 ConfirmSampleDTO: { ids, sendUser?, sendTime? }
export const ybcj_confirmSample_qrcy = (data) => {
  return http.request("post", "/sampleCollection/confirmSample", {
    data: data
  });
};
//样本采集-重打条码  暂时不对接
export const ybcj_reprintBarcode = (data) => {
  return http.request("post", "/sampleCollection/reprintBarcode", {
    data: data
  });
};
//样本采集-打印条码 暂时不对接
export const ybcj_printBarcode = (data) => {
  return http.request("post", "/sampleCollection/printBarcode", {
    data: data
  });
};
//样本采集-样本收集统计 （统计信息）
export const ybcj_statisticsCount = (data) => {
  return http.request("post", "/sampleCollection/statistics", {
    data: data
  });
};

// 样本采集-批量修改采样时间
export const ybcj_batchUpdateSampleTime = (data) => {
  return http.request("post", "/sampleCollection/batchUpdateSampleTime", {
    data: data
  });
};

//样本采集-取消采样
export const ybcj_cancelSample = (data) => {
  return http.request("post", "/sampleCollection/cancelSample", {
    data: data
  });
};
//样本采集-作废条码
export const ybcj_invalidateBarcode_zftm = (data) => {
  return http.request("post", "/sampleCollection/invalidateBarcode", {
    data: data
  });
};

//样本采集-作废条码弹窗列表
export const ybcj_getInvalidateBarcodeApplyInfo = (data) => {
  return http.request("post", "/sampleCollection/invalidateBarcode/applyInfo", {
    data: data
  });
};

