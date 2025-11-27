/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-26 09:08:36
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-27 15:52:35
 * @FilePath: \lis_web\src\api\server\xtsz\wswjcsz\wswjcsz.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

/**
 * 微生物基础设置 API
 */

import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

//批量获取字典
export const dictListByType = (data) => {
    return http.request("post", "/system/dict/dictListByType", {
      data: data
    });
  };
//微生物维护----------------
//分页查询
export const wswwh_getTableList = (data) => {
  return http.request("post", "/pubMicrobe/query/page", {
    data: data
  });
};
//新增
export const wswwh_save = (data) => {
  return http.request("post", "/pubMicrobe/save", {
    data: data
  });
};
//删除
export const wswwh_del = (data) => {
  return http.request("post", "/pubMicrobe/remove/ids", {
    data: data
  });
};
//修改状态
export const wswwh_changeStatus = (data) => {
  return http.request("post", "/pubMicrobe/update/status", {
    data: data
  });
};
//药敏组关联微生物
export const wswwh_relevancySensitive = (data) => {
  return http.request("post", "/pubMicrobe/relevancySensitive", {
    data: data
  });
};

//导入
export const wswwh_importData = (data) => {
  return http.request("post", "/pubMicrobe/import/excel", {
    data: data
  });
};


//抗生素维护----------------
//分页查询
export const ksswh_getTableList = (data) => {
    return http.request("post", "/pubAntibiotic/query/page", {
      data: data
    });
  };
  //新增
  export const ksswh_save = (data) => {
    return http.request("post", "/pubAntibiotic/save", {
      data: data
    });
  };
  //删除
  export const ksswh_del = (data) => {
    return http.request("post", "/pubAntibiotic/remove/ids", {
      data: data
    });
  };
  //修改状态
  export const ksswh_changeStatus = (data) => {
    return http.request("post", "/pubAntibiotic/update/status", {
      data: data
    });
  };
  
  //导入
  export const ksswh_importData = (data) => {
    return http.request("post", "/pubAntibiotic/import/excel", {
      data: data
    });
  };
  


  //药敏结果状态----------------
//分页查询
export const ymjgzt_getTableList = (data) => {
    return http.request("post", "/pubDrugSensitiveResultStatus/query/page", {
      data: data
    });
  };
  //新增
  export const ymjgzt_save = (data) => {
    return http.request("post", "/pubDrugSensitiveResultStatus/save", {
      data: data
    });
  };
  //删除
  export const ymjgzt_del = (data) => {
    return http.request("post", "/pubDrugSensitiveResultStatus/remove/ids", {
      data: data
    });
  };
  //修改状态
  export const ymjgzt_changeStatus = (data) => {
    return http.request("post", "/pubDrugSensitiveResultStatus/update/status", {
      data: data
    });
  };
  

  
  //培养基维护----------------
//分页查询
export const pyjwh_getTableList = (data) => {
    return http.request("post", "/pubCulture/query/page", {
      data: data
    });
  };
  //新增
  export const pyjwh_save = (data) => {
    return http.request("post", "/pubCulture/save", {
      data: data
    });
  };
  //删除
  export const pyjwh_del = (data) => {
    return http.request("post", "/pubCulture/remove/ids", {
      data: data
    });
  };
  //修改状态
  export const pyjwh_changeStatus = (data) => {
    return http.request("post", "/pubCulture/update/status", {
      data: data
    });
  };
  


    //项目与培养基----------------
//分页查询
export const xmypyj_getTableList = (data) => {
    return http.request("post", "/pubCultureItem/query/page", {
      data: data
    });
  };
  //新增
  export const xmypyj_save = (data) => {
    return http.request("post", "/pubCultureItem/save", {
      data: data
    });
  };
  //删除
  export const xmypyj_del = (data) => {
    return http.request("post", "/pubCultureItem/remove/ids", {
      data: data
    });
  };
  //修改状态
  export const xmypyj_changeStatus = (data) => {
    return http.request("post", "/pubCultureItem/update/status", {
      data: data
    });
  };



  //药敏组维护
  //新增
  export const ymgzwh_save = (data) => {
    return http.request("post", "/pubDrugSensitive/save", {
      data: data
    });
  };
  //删除
  export const ymgzwh_del = (data) => {
    return http.request("post", "/pubDrugSensitive/remove/ids", {
      data: data
    });
  };
  //修改状态
  export const ymgzwh_changeStatus = (data) => {
    return http.request("post", "/pubDrugSensitive/update/status", {
      data: data
    });
  };
  //分页查询
  export const ymgzwh_getTableList = (data) => {
    return http.request("post", "/pubDrugSensitive/query/page", {
      data: data
    });
  };

  //药敏组维护-参考范围
  //分页查询
  export const ymgzwh_ckfw_getTableList = (data) => {
    return http.request("post", "/pubDrugSensitiveAntibiotic/query/page", {
      data: data
    });
  };
  //新增-外面的表格批量保存
  export const ymgzwh_ckfw_save = (data) => {
    return http.request("post", "/pubDrugSensitiveAntibiotic/save", {
      data: data
    });
  };
  //删除
  export const ymgzwh_ckfw_del = (data) => {
    return http.request("post", "/pubDrugSensitiveAntibiotic/remove/ids", {
      data: data
    });
  };
  //修改状态
  export const ymgzwh_ckfw_changeStatus = (data) => {
    return http.request("post", "/pubDrugSensitiveAntibiotic/update/status", {
      data: data
    });
  };
  //加入
  export const ymgzwh_ckfw_add_gl = (data) => {
    return http.request("post", "/pubDrugSensitiveAntibiotic/join", {
      data: data
    });
  };
  