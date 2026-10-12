import { http } from "@/api/index";

// 节点超时提醒：批量标记已推送，HTTP 封装统一添加 /lis 前缀。
export const markPushed = (data) => {
  return http.request("post", "/labNodeTimeout/markPushed", { data });
};

// 进入系统及全局 WS 重连后扫描当前机构的节点超时，无请求参数。
export const scanNodeTimeout = () => {
  return http.request("post", "/labNodeTimeout/scan");
};

//获取当前用户检验组
export const getCurrentUserCheckGroup = (data) => {
  return http.request("get", "/system/user/getCurrentUserCheckGroup", {
    params: data
  });
};
//核收样本
export const acceptSample = (data) => {
  return http.request("post", "/labReport/accept", {
    data: data
  });
};
//样本检验-左边-生成样本号 get /labReport/generateSampleNo/{testGroupId}
export const ybjy_left_generateSampleNo = (testGroupId) => {
  return http.request("get", `/labReport/generateSampleNo/${testGroupId}`, {});
};

//样本检验-左边-获取最大样本号 post /labReport/getMaxGenerateSampleNo
export const ybjy_left_getMaxGenerateSampleNo = (data) => {
  return http.request("post", "/labReport/getMaxGenerateSampleNo", {
    data: data
  });
};

//获取当前检验组下的用户
export const getUserListByGroup = (data) => {
  return http.request("post", "/system/user/getList", {
    data: data
  });
};  

// 样本检验-左边-样本信息查询 post /sampleCheck/searchByBarCode
export const ybjy_left_ybxxTableList = (data) => {
  return http.request("post", "/sampleCheck/searchByBarCode", {
    data: data
  });
};

// 样本检验-左边-保存列表显示顺序 post /system/user/updateCheckGroupOrder
export const ybjy_left_updateCheckGroupOrder = (data) => {
  return http.request("post", "/system/user/updateCheckGroupOrder", {
    data: data
  });
};

// 样本检验-左边-拒收退回弹窗查询 post /sampleCheck/getInProgressAndReceived
export const ybjy_left_getInProgressAndReceived = (data) => {
  return http.request("post", "/sampleCheck/getInProgressAndReceived", {
    data: data
  });
};

// 样本检验-左边-总样本数 post /sampleCheck/totalSample
export const ybjy_left_totalNum = (data) => {
  return http.request("post", "/sampleCheck/totalSample", {
    data: data
  });
};

// 样本检验-左边-新增样本 post /sampleCheck/add
export const ybjy_left_addSample = (data) => {
  return http.request("post", "/sampleCheck/add", {
    data: data
  });
};

// 样本检验-左边-更新样本信息 post /sampleCheck/update
export const ybjy_left_updateSample = (data) => {
  return http.request("post", "/sampleCheck/update", {
    data: data
  });
};

// 样本检验-左边-操作记录列表 post /system/log/list
export const ybjy_left_czjl_list = (data) => {
  return http.request("post", "/system/log/list", {
    data: data
  });
};

// 样本检验-操作记录分页查询 post /report/log/page
export const ybjy_left_czjl_page = (data) => {
  return http.request("post", "/report/log/page", {
    data: data
  });
};


// 样本检验-左边-检验确认 post /sampleCheck/confirm
export const ybjy_left_confirmSample = (data) => {
  return http.request("post", "/sampleCheck/confirm", {
    data: data
  });
};

// 样本检验-左边-取消确认 post /sampleCheck/cancelConfirm
export const ybjy_left_cancelConfirm = (data) => {
  return http.request("post", "/sampleCheck/cancelConfirm", {
    data: data
  });
};

// 样本检验-左边-初审 post /sampleCheck/firstCheck
export const ybjy_left_firstCheck = (data) => {
  return http.request("post", "/sampleCheck/firstCheck", {
    data: data
  });
};

// 样本检验-左边-复审 post /sampleCheck/secondCheck
export const ybjy_left_secondCheck = (data) => {
  return http.request("post", "/sampleCheck/secondCheck", {
    data: data
  });
};

// 样本检验-左边-取消审核 post /sampleCheck/cancelCheck
export const ybjy_left_cancelCheck = (data) => {
  return http.request("post", "/sampleCheck/cancelCheck", {
    data: data
  });
};

// 样本检验-左边-常规转质控 post /sampleCheck/transferQc
export const ybjy_left_transferQc = (data) => {
  return http.request("post", "/sampleCheck/transferQc", {
    data: data
  });
};

// 样本检验-左边-通过样本号获取样本信息 post /sampleCheck/getSampleInfo
export const ybjy_left_getSampleInfo = (data) => {
  return http.request("post", "/sampleCheck/getSampleInfo", {
    data: data
  });
};

// 样本检验-左边-合并检验单 post /sampleCheck/mergeInspection
export const ybjy_left_mergeInspection = (data) => {
  return http.request("post", "/sampleCheck/mergeInspection", {
    data: data
  });
};

// 样本检验-左边-样本撤销核收 post /sampleCheck/cancelSample
export const ybjy_left_cancelSample = (data) => {
  return http.request("post", "/sampleCheck/cancelSample", {
    data: data
  });
};

// 样本检验-左边-样本作废(删除) post /sampleCheck/invalidSample
export const ybjy_left_invalidSample = (data) => {
  return http.request("post", "/sampleCheck/invalidSample", {
    data: data
  });
};

// 样本检验-左边-取消作废(删除) post /sampleCheck/cancelInvalidSample
export const ybjy_left_cancelInvalidSample = (data) => {
  return http.request("post", "/sampleCheck/cancelInvalidSample", {
    data: data
  });
};

// 样本检验-左边-批量新增样本 post /sampleCheck/batchAdd
export const ybjy_left_batchAddSample = (data) => {
  return http.request("post", "/sampleCheck/batchAdd", {
    data: data
  });
};
//样本检验-左边-批量初审、复审 查询 post /sampleCheck/batchFirstCheckQuery
export const ybjy_left_batchFirstCheckQuery = (data) => {
  return http.request("post", "/sampleCheck/batchFirstCheckQuery", {
    data: data
  });
};
//样本检验-左边-批量复制查询 post /sampleCheck/batchCopyQuery
export const ybjy_left_batchCopyQuery = (data) => {
  return http.request("post", "/sampleCheck/batchCopyQuery", {
    data: data
  });
};
//样本检验-左边-批量复制项目查询 post /sampleCheck/batchCopyProjectQuery
export const ybjy_left_batchCopyProjectQuery = (data) => {
  return http.request("post", "/sampleCheck/batchCopyProjectQuery", {
    data: data
  });
};
//样本检验-左边-批量复制保存 post /sampleCheck/batchCopy
export const ybjy_left_batchCopySave = (data) => {
  return http.request("post", "/sampleCheck/batchCopy", {
    data: data
  });
};
//样本检验-左边-批量初审、复审 微生物批量审核查询 post /sampleCheck/batchMicroCheckQuery
export const ybjy_left_batchMicroCheckQuery = (data) => {
  return http.request("post", "/sampleCheck/batchMicroCheckQuery", {
    data: data
  });
};
//样本检验-左边-批量初审、复审 post /sampleCheck/batchFirstCheck
export const ybjy_left_batchFirstCheck = (data) => {
  return http.request("post", "/sampleCheck/batchFirstCheck", {
    data: data
  });
};
//样本检验-左边-批量审核设置查询 post /sampleCheck/checkSettingQuery
export const ybjy_left_checkSettingQuery = (data) => {
  return http.request("post", "/sampleCheck/checkSettingQuery", {
    data: data
  });
};
//样本检验-左边-审核设置保存 post //sampleCheck/checkSettingSave
export const ybjy_left_checkSettingSave = (data) => {
  return http.request("post", "/sampleCheck/checkSettingSave", {
    data: data
  });
};

//样本检验-左边-审核密码弹窗 post /sampleCheck/checkPassword
export const ybjy_left_checkPassword = (data) => {
  return http.request("post", "/sampleCheck/checkPassword", {
    data: data
  });
};
//样本检验-左边-根据检验组ID查询规则列表 get /intelligentReviewRule/list/{testGroupId}
export const ybjy_left_getZnshszRules = (data) => {
  return http.request("get", `/intelligentReviewRule/list/${data.testGroupId}`, {});
};
//样本检验-左边-批量保存智能审核规则 post /intelligentReviewRule/batchSave
export const ybjy_left_batchSave_znshsz = (data) => {
  return http.request("post", "/intelligentReviewRule/batchSave", {
    data: data
  });
};

//样本检验-左边-审核专家审核规则 post /labReport/auditProfessorRule
export const ybjy_left_auditProfessorRule = (data) => {
  return http.request("post", "/labReport/auditProfessorRule", {
    data: data
  });
};
//样本检验-左边-审核专家审核规则_微生物  post /labReport/auditProfessorRule
export const ybjy_left_auditProfessorRule_wsw = (data) => {
  return http.request("post", "/sampleCheck/microBioCheck", {
    data: data
  });
};

//样本检验-左边-微生物审核提醒设置查询  post /sampleCheck/microBioCheckSettingQuery
export const ybjy_left_microBioCheckSettingQuery = (data) => {
  return http.request("post", "/sampleCheck/microBioCheckSettingQuery", {
    data: data
  });
};
//样本检验-左边-微生物审核提醒设置保存  post /sampleCheck/microBioCheckSettingSave
export const ybjy_left_microBioCheckSettingSave = (data) => {
  return http.request("post", "/sampleCheck/microBioCheckSettingSave", {
    data: data
  });
};

//样本签收-左边-样本拒收-确认拒收
export const ybjy_left_ybjs = (data) => {
  return http.request("post", "/sampleCheck/rollback", {
    data: data
  });
};

//样本签收-左边-样本稀释-样本稀释结果 列表 post  /sampleProcess/item/dilutionList
export const ybjy_left_ybcl_ybxs_list = (data) => {
  return http.request("post", "/sampleProcess/item/dilutionList", {
    data: data
  });
};
//样本签收-左边-样本稀释-稀释样本结果 确认 post  /sampleProcess/item/dilutionConfirm
export const ybjy_left_ybcl_ybxs_save = (data) => {
  return http.request("post", "/sampleProcess/item/dilutionConfirm", {
    data: data
  });
};

//样本签收-左边 校验是否有危急值  post  
export const ybjy_left_checkWjzStatus = (data) => {
  return http.request("post", "/sampleCheck/checkCriticalValue", {
    data: data
  });
};
//样本签收-左边 获取评语、样本备注  post  /pubTestGroupPhrase/getPhrase
export const ybjy_left_getPyAndRemake = (data) => {
  return http.request("post", "/pubTestGroupPhrase/getPhrase", {
    data: data
  });
};

