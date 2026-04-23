/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 样本采集 API
 */

import { http } from "@/api/index";



//样本签收-根据条码查询样本信息
export const ybqs_getSampleInfoByBarcode = (data) => {
  return http.request("post", "/sampleSign/searchByBarCode", {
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
//样本签收-未签收、已分发、退回样本详情查询 status:LabApplyStatus 4:未签收 6:签收未分发 7:已分发
export const ybqs_getTableListByStatus = (data) => {
  return http.request("post", "/sampleSign/pageSampleSignDetail", {
    data: data
  });
};

//样本签收-批量签收样本
export const ybqs_batchSignSample_plqs = (data) => {
  return http.request("post", "/sampleSign/batchConfirmSign", {
    data: data
  });
};

//样本签收-手动分发
export const ybqs_manualDistribution_ff = (data) => {
  return http.request("post", "/sampleSign/distributionRule", {
    data: data
  });
};

//样本签收-分发查询（弹窗展示用）
export const ybqs_listDistribution_ff = (data) => {
  return http.request("post", "/sampleSign/listDistribution", {
    data: data
  });
};
//样本签收-签收样本统计
export const ybqs_statisticsCount = (data) => {
  return http.request("post", "/sampleSign/sampleTubeCount", {
    data: data
  });
};
//样本签收-退回
export const ybqs_rollback = (data) => {
  return http.request("post", "/sampleSign/rollback", {
    data: data
  });
};
//样本签收-退回标本详情查询
export const ybqs_getSampleInfoByBarcode_thbb = (data) => {
  return http.request("post", "/sampleSign/sampleSignDetail", {
    data: data
  });
};

