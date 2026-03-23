
/**
 * 系统参数设置 API
 */

 import { http } from "@/api/index";
 import { loadingFn } from "@/api/api.js";

  //------------------------存储管理接口---------------------------
 //列表--左边下面的生化冰箱试管架列表
 export const ccgl_getLbTableList = (data) => {
    return http.request("post", "/tubeStorage/tubeRack/query/pageByFridge", {
      data: data
    });
  };
   //样本位置查询
 export const ccgl_sampleLocation = (data) => {
    return http.request("post", "/tubeStorage/sampleLocation", {
      data: data
    });
  };
    //样本存入
  export const ccgl_sampleSave= (data) => {
     return http.request("post", "/tubeStorage/sampleSave", {
       data: data
     });
   };
    //销毁
    export const ccgl_sampleDisposal= (data) => {
        return http.request("post", "/tubeStorage/sampleDisposal", {
          data: data
        });
      };
   //右侧位置显示图和列表查询
   export const ccgl_rackDetail= (data) => {
    return http.request("post", "/tubeStorage/tubeRackDetail", {
      data: data
    });
  };
   //再存入
   export const ccgl_sampleReSave= (data) => {
    return http.request("post", "/tubeStorage/sampleReSave", {
      data: data
    });
  };
     //取出样本
     export const ccgl_takeOutSample= (data) => {
        return http.request("post", "/tubeStorage/takeOutSample", {
          data: data
        });
      };

  //分页查询操作记录
  export const ccgl_logPage= (data) => {
    return http.request("post", "/tubeStorage/log/page", {
      data: data
    });
  };

   //操作记录-试管架查询下拉选项
   export const ccgl_getTubeRackList = (data) => {
    return http.request("post", "/tubeStorage/tubeRack/query/page", {
      data: data
    });
  };


 //------------------------试管架维护接口---------------------------
 //列表
 export const sgjwh_getTableList = (data) => {
   return http.request("post", "/tubeStorage/tubeRack/query/page", {
     data: data
   });
 };
  //详情
  export const sgjwh_getTableDetails = (data) => {
    return http.request("get", `/tubeStorage/tubeRack/${data.id}`, {
        params: data
    });
  };
   //保存
 export const sgjwh_save = (data) => {
    return http.request("post", "/tubeStorage/tubeRack/saveOrUpdate", {
      data: data
    });
  };
 





   //------------------------冰箱维护维护接口---------------------------
 //列表
 export const bxwh_getTableList = (data) => {
    return http.request("post", "/tubeStorage/fridge/query/page", {
      data: data
    });
  };
   //详情
   export const bxwh_getTableDetails = (data) => {
     return http.request("get", `/tubeStorage/fridge/${data.id}`, {
         params: data
     });
   };
    //保存
  export const bxwh_save = (data) => {
     return http.request("post", "/tubeStorage/fridge/saveOrUpdate", {
       data: data
     });
   };
  