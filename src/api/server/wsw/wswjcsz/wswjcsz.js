/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-26 09:08:36
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-03 16:36:22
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
//取消药敏组关联微生物
export const wswwh_cancelRelevancySensitive = (data) => {
  return http.request("post", "/pubMicrobe/cancel/relevancySensitive", {
    data: data
  });
};

//导入
export const wswwh_importData = (data) => {
  return http.request("post", "/pubMicrobe/import/excel", {
    data: data
  },
  {
    headers: {
        "Content-Type": "multipart/form-data",
    },
}
  );
};

//微生物导入模板下载
export const ksswh_downloadMicrobeTemplate = (data = {}, fileName) => {
  return loadingFn(
    http.request("get", "/pubMicrobe/import/template", {
      params: data,
      responseType: 'blob',
      fileName,
      fileExt: 'xlsx',
    })
  );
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
    },
    {
      headers: {
          "Content-Type": "multipart/form-data",
      },
  }
    );
  };
//抗生素导入模板下载
export const ksswh_downloadAntibioticTemplate = (data = {}, fileName) => {
  return loadingFn(
    http.request("get", "/pubAntibiotic/import/template", {
      params: data,
      responseType: 'blob',
      fileName,
      fileExt: 'xlsx',
    })
  );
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
//编辑
export const xmypyj_update = (data) => {
  return http.request("post", "/pubCultureItem/update", {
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

//微生物检验过程
//分页查询
export const wswjygc_getTableList = (data) => {
  return http.request("post", "/pubMicrobeProcess/query/page", {
    data: data
  });
};
//更新微生物检验过程
export const wswjygc_update = (data) => {
  return http.request("post", "/pubMicrobeProcess/update", {
    data: data
  });
};

//分页查询默认项
export const wswjygc_getDefaultList = (data) => {
  return http.request("post", "/pubMicrobeProcess/default/query/page", {
    data: data
  });
};
//批量更新默认项
export const wswjygc_updateDefault = (data) => {
  return http.request("post", "/pubMicrobeProcess/default/update", {
    data: data
  });
};
//分页查询默认项下的常用项列表
export const wswjygc_getDefaultList_item = (data) => {
  return http.request("post", "/pubMicrobeProcess/common/query/page", {
    data: data
  });
};
//批量更常用项目
export const wswjygc_updateDefault_item = (data) => {
  return http.request("post", "/pubMicrobeProcess/common/saveOrUpdate", {
    data: data
  });
};
//删除常用项
export const wswjygc_delDefault_item = (data) => {
  return http.request("post", "/pubMicrobeProcess/common/remove/ids", {
    data: data
  });
};
//查询微生物列表
export const wswjygc_microItemList = (data) => {
  return http.request("post", "/pubMicrobeProcess/microItemList", {
    data: data
  });
};

// 仪器微生物对照
//分页查询
export const yqwswdz_getTableList = (data) => {
  return http.request("post", "/pubInstrument/query/page", {
    data: data
  });
};
//仪器微生物对照-仪器微生物
//分页查询--查询仪器已关联微生物列表
export const yqwswdz_yqwsw_getTableList = (data) => {
  return http.request("post", "/instrumentRel/microbe/list", {
    data: data
  });
};
//新增仪器关联微生物 (也是加入)
export const yqwswdz_yqwsw_add_gl = (data) => {
  return http.request("post", "/instrumentRel/microbe/add", {
    data: data
  });
};
//删除仪器关联微生物 (也是移除)
export const yqwswdz_yqwsw_del_gl = (data) => {
  return http.request("post", "/instrumentRel/microbe/remove", {
    data: data
  });
};
//仪器微生物自动对照
export const yqwswdz_yqwsw_auto = (data) => {
  return http.request("post", "/instrumentRel/microbe/autoMatch", {
    data: data
  });
};
//仪器微生物保存(保存)
export const yqwswdz_yqwsw_update = (data) => {
  return http.request("post", "/instrumentRel/microbe/update", {
    data: data
  });
};
//查询仪器未关联微生物列表
export const yqwswdz_yqwsw_unsetList = (data) => {
  return http.request("post", "/instrumentRel/microbe/unsetList", {
    data: data
  });
};
//仪器抗生素对照
//分页查询--查询仪器已关联抗生素列表
export const yqwswdz_yqkss_getTableList = (data) => {
  return http.request("post", "/instrumentRel/antibiotic/list", {
    data: data
  });
};
//新增仪器关联抗生素 (也是加入)
export const yqwswdz_yqkss_add_gl = (data) => {
  return http.request("post", "/instrumentRel/antibiotic/add", {
    data: data
  });
};
//删除仪器关联抗生素 (也是移除)
export const yqwswdz_yqkss_del_gl = (data) => {
  return http.request("post", "/instrumentRel/antibiotic/remove", {
    data: data
  });
};
//仪器抗生素更新(保存)
export const yqwswdz_yqkss_update = (data) => {
  return http.request("post", "/instrumentRel/antibiotic/update", {
    data: data
  });
};
//查询仪器未关联抗生素列表
export const yqwswdz_yqkss_unsetList = (data) => {
  return http.request("post", "/instrumentRel/antibiotic/unsetList", {
    data: data
  });
};
//仪器药敏结果对照
//查询仪器已关联药敏结果列表
export const yqwswdz_yqymjg_getTableList = (data) => {
  return http.request("post", "/instrumentRel/drugSensitiveResultStatus/list", {
    data: data
  });
};
//新增仪器关联药敏结果 (也是加入)
export const yqwswdz_yqymjg_add_gl = (data) => {
  return http.request("post", "/instrumentRel/drugSensitiveResultStatus/add", {
    data: data
  });
};
//删除仪器关联药敏结果 (也是移除)
export const yqwswdz_yqymjg_del_gl = (data) => {
  return http.request("post", "/instrumentRel/drugSensitiveResultStatus/remove", {
    data: data
  });
};
//仪器药敏结果更新(保存)
export const yqwswdz_yqymjg_update = (data) => {
  return http.request("post", "/instrumentRel/drugSensitiveResultStatus/update", {
    data: data
  });
};
//查询仪器未关联药敏结果列表
export const yqwswdz_yqymjg_unsetList = (data) => {
  return http.request("post", "/instrumentRel/drugSensitiveResultStatus/unsetList", {
    data: data
  });
};
//仪器培养基对照
//查询仪器已关联培养基列表
export const yqwswdz_yqpyj_getTableList = (data) => {
  return http.request("post", "/instrumentRel/culture/list", {
    data: data
  });
};
//新增仪器关联培养基 (也是加入)
export const yqwswdz_yqpyj_add_gl = (data) => {
  return http.request("post", "/instrumentRel/culture/add", {
    data: data
  });
};
//删除仪器关联培养基 (也是移除)
export const yqwswdz_yqpyj_del_gl = (data) => {
  return http.request("post", "/instrumentRel/culture/remove", {
    data: data
  });
};
//仪器培养基更新(保存)
export const yqwswdz_yqpyj_update = (data) => {
  return http.request("post", "/instrumentRel/culture/update", {
    data: data
  });
};
//查询仪器未关联培养基列表
export const yqwswdz_yqpyj_unsetList = (data) => {
  return http.request("post", "/instrumentRel/culture/unsetList", {
    data: data
  });
};
