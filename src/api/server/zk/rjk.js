   
/**
 * 日监控 API
 */

 import { http } from "@/api/index";
 import { loadingFn } from "@/api/api.js";
 //仪器状态统计（柱状图上面的那四个矩形框）
 export const getInstrumentStatus = (data) => {
    return http.request("post", "/qc/daily/monitor/instrumentStatusStats", {
      data: data
    });
  };


   //仪器项目数量统计（柱状图）
 export const getInstrumentItemStats = (data) => {
    return http.request("post", "/qc/daily/monitor/instrumentItemStats", {
      data: data
    });
  };

     //相关信息-表头(相关信息的动态表头和相关信息后面动态tab的取值)
 export const getCompareInfoHeaders = (data) => {
    return http.request("post", "/qc/daily/monitor/compareInfoHeaders", {
      data: data
    });
  };


       //相关信息-动态tab的表格明细
 export const getCompareInfxoGroupDetail = (data) => {
    return http.request("post", "/qc/daily/monitor/compareInfxoGroupDetail", {
      data: data
    });
  };

         //相关信息-表格明细
 export const getCompareInfoGroupDetails = (data) => {
    return http.request("post", "/qc/daily/monitor/compareInfoGroupDetails", {
      data: data
    });
  };

     //获取当前用户检验组
     export const getCurrentUserCheckGroup = (data) => {
        return http.request("get", '/system/user/getCurrentUserCheckGroup', {
            params: data
        });
      };
      
   //详情
   export const bxwh_getTableDetails = (data) => {
     return http.request("get", `/tubeStorage/fridge/${data.id}`, {
         params: data
     });
   };