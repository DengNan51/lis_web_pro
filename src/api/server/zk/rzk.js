/**
 * 日质控 API
 */

import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";
//仪器下拉框查询
export const getPubInstrument = (data) => {
  return http.request("post", "/pubInstrument/query/page", {
    data: data
  });
};

//日质控-质控信息（上面表格查询）
export const getQcInfo = (data) => {
  return http.request("post", "/qc/daily/qcInfo", {
    data: data
  });
};

//对比信息-表头(对比信息的动态表头和对比信息后面动态tab的取值)
export const getCompareInfoHeaders = (data) => {
  return http.request("post", "/qc/daily/compareInfoHeaders", {
    data: data
  });
};

//对比信息表格明细
export const getCompareInfoDetails = (data) => {
  return http.request("post", "/qc/daily/compareInfoDetails", {
    data: data
  });
};

//动态tabs下的删除
export const getUpdateProjectDisplayDelete = (data) => {
  return http.request("post", "/qc/daily/updateProjectDisplayStatus", {
    data: data
  });
};

//动态tabs下的编辑
export const getUpdateQcInfo = (data) => {
  return http.request("post", "/qc/daily/updateQcInfo", {
    data: data
  });
};

//更新当日评语
export const getUpdateDailyComment = (data) => {
  return http.request("post", "/qc/daily/updateDailyComment", {
    data: data
  });
};

//获取当日评语
export const getDailyComment = (data) => {
  return http.request("post", "/qc/daily/getDailyComment", {
    data: data
  });
};


  //获取当日审核意见
  export const getDailyAuditOpinion = (data) => {
    return http.request("post", '/qc/daily/getDailyAuditOpinion', {
        data: data
    });
  };

    //审核
    export const getUpdateDailyAuditOpinion = (data) => {
      return http.request("post", '/qc/daily/updateDailyAuditOpinion', {
          data: data
      });
    };

   //取消审核
   export const getCancelDailyAuditOpinion = (data) => {
    return http.request("post", '/qc/daily/cancelDailyAuditOpinion', {
        data: data
    });
  };

   //审核保存
   export const getSaveDailyAuditOpinion = (data) => {
    return http.request("post", '/qc/daily/saveDailyAuditOpinion', {
        data: data
    });
  };


     //导出对比信息分组明细
     export const getExportCompareInfoGroupDetail = (data) => {
      return http.request("post", '/qc/daily/exportCompareInfoGroupDetail', {
          data: data,
          responseType: "blob",
          fileName: '对比信息分组明细导出',
          fileExt: 'xlsx',
      });
    };

// 质控-分页查询质控操作日志 post /qc/log/page
export const getQcLogPage = (data) => {
  return http.request("post", "/qc/log/page", {
    data: data
  });
};

