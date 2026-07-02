/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-14 14:46:10
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-28 16:45:37
 * @FilePath: \lis_web\src\api\server\xtsz\jyjcsjsz\jyjcsjsz.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * 采样管维护 API
 */

import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL="http://192.168.1.100:8080/api/ybsh";
//获取业务字典
export const getFixedDictData = (data) => {
  return http.request("post", "/pub/dict/types", {
    data: data
  });
};
//通过编码查询参数----用于业务控制按钮权限
export const getBusinessPermissionByCode = (data) => {
  return http.request("post", "/system/params/paramsListByCode", {
    data: data
  });
};

//根据ID查询菜单 get
export const getMenuById = (id) => {
  return http.request("get", `/system/menu/${id}`);
};
//查询菜单树 get
export const getMenuTree = () => {
  return http.request("get", `/system/menu/tree`);
};
//获取子菜单
export const getChildMenu = (data) => {
  return http.request("get", "/auth/getSubmenu", {
    params: data
  });
};
//采样管维护----------------
//分页查询
export const cygwh_getTableList = (data) => {
  return http.request("post", "/pubSample/query/page", {
    data: data
  });
};
//新增
export const cygwh_save = (data) => {
  return http.request("post", "/pubSample/save", {
    data: data
  });
};
//删除
export const cygwh_del = (data) => {
  return http.request("post", "/pubSample/remove/ids", {
    data: data
  });
};
//修改状态
export const cygwh_changeStatus = (data) => {
  return http.request("post", "/pubSample/update/status", {
    data: data
  });
};

//采样组维护----------------
//分页查询
export const cyzwh_getTableList = (data) => {
  return http.request("post", "/pubSampleGroup/query/page", {
    data: data
  });
};
//新增
export const cyzwh_save = (data) => {
  return http.request("post", "/pubSampleGroup/save", {
    data: data
  });
};
//删除
export const cyzwh_del = (data) => {
  return http.request("post", "/pubSampleGroup/remove/ids", {
    data: data
  });
};
//修改状态
export const cyzwh_changeStatus = (data) => {
  return http.request("post", "/pubSampleGroup/update/status", {
    data: data
  });
};
// 获取下一个编码
export const cyzwh_getNextCode = () => {
  return http.request("get", "/pubSampleGroup/nextCode");
};

//采样组关联项目
//新增
export const cyzgl_save = (data) => {
  return http.request("post", "/pubSampleGroupRelItem/save", {
    data: data
  });
};
//删除
export const cyzgl_del = (data) => {
  return http.request("post", "/pubSampleGroupRelItem/remove/ids", {
    data: data
  });
};
//修改状态
export const cyzgl_changeStatus = (data) => {
  return http.request("post", "/pubSampleGroupRelItem/update/status", {
    data: data
  });
};
//分页查询
export const cyzgl_getTableList = (data) => {
  return http.request("post", "/pubSampleGroupRelItem/query/page", {
    data: data
  });
};

//专业类型维护----------------
//分页查询
export const zylxwh_getTableList = (data) => {
  return http.request("post", "/pubSampleSpecialty/query/page", {
    data: data
  });
};
//新增
export const zylxwh_save = (data) => {
  return http.request("post", "/pubSampleSpecialty/save", {
    data: data
  });
};
//删除
export const zylxwh_del = (data) => {
  return http.request("post", "/pubSampleSpecialty/remove/ids", {
    data: data
  });
};
//修改状态
export const zylxwh_changeStatus = (data) => {
  return http.request("post", "/pubSampleSpecialty/update/status", {
    data: data
  });
};

//检验组设置----------------
//分页查询
export const jyzsz_getTableList = (data) => {
  return http.request("post", "/pubTestGroup/query/page", {
    data: data
  });
};
//新增
export const jyzssz_save = (data) => {
  return http.request("post", "/pubTestGroup/save", {
    data: data
  });
};
//删除
export const jyzssz_del = (data) => {
  return http.request("post", "/pubTestGroup/remove/ids", {
    data: data
  });
};
//修改状态
export const jyzssz_changeStatus = (data) => {
  return http.request("post", "/pubTestGroup/update/status", {
    data: data
  });
};
//检验组关联
//新增
export const jyzgl_save = (data) => {
  return http.request("post", "/pubTestGroupRelItem/save", {
    data: data
  });
};
//删除
export const jyzgl_del = (data) => {
  return http.request("post", "/pubTestGroupRelItem/remove/ids", {
    data: data
  });
};
//修改状态
export const jyzgl_changeStatus = (data) => {
  return http.request("post", "/pubTestGroupRelItem/update/status", {
    data: data
  });
};
//分页查询
export const jyzgl_getTableList = (data) => {
  return http.request("post", "/pubTestGroupRelItem/query/page", {
    data: data
  });
};
//修改内容
export const jyzgl_update = (data) => {
  return http.request("post", "/pubTestGroupRelItem/update/content", {
    data: data
  });
};
// 分配小组 pubTestGroupRelItem/save
export const jyzgl_allot = (data) => {
  return http.request("post", "/pubTestGroupRelItem/save", {
    data: data
  });
}
//检验组短语
//新增
export const jyzdy_save = (data) => {
  return http.request("post", "/pubTestGroupPhrase/save", {
    data: data
  });
};
//删除
export const jyzdy_del = (data) => {
  return http.request("post", "/pubTestGroupPhrase/remove/ids", {
    data: data
  });
};
//修改状态
export const jyzdy_changeStatus = (data) => {
  return http.request("post", "/pubTestGroupPhrase/update/status", {
    data: data
  });
};
//分页查询
export const jyzdy_getTableList = (data) => {
  return http.request("post", "/pubTestGroupPhrase/query/page", {
    data: data
  });
};

// 项目设置
// 新增
export const xmsz_save = (data) => {
  return http.request("post", "/pubItem/save", {
    data: data
  });
};
// 删除
export const xmsz_del = (data) => {
  return http.request("post", "/pubItem/remove/ids", {
    data: data
  });
};
// 修改状态
export const xmsz_changeStatus = (data) => {
  return http.request("post", "/pubItem/update/status", {
    data: data
  });
};
// 分页查询
export const xmsz_getTableList = (data) => {
  return http.request("post", "/pubItem/query/page", {
    data: data
  });
};
// 项目同步
export const xmsz_syncItemsInfo = () => {
  return http.request("post", "/esb/dict/syncItemsInfo");
};

//项目设置-项目参考值维护
//新增
export const xmsz_xmckzwh_save = (data) => {
  return http.request("post", "/pubItemReference/save", {
    data: data
  });
};
//删除
export const xmsz_xmckzwh_del = (data) => {
  return http.request("post", "/pubItemReference/remove/ids", {
    data: data
  });
};
//修改状态
export const xmsz_xmckzwh_changeStatus = (data) => {
  return http.request("post", "/pubItemReference/update/status", {
    data: data
  });
};
//分页查询
export const xmsz_xmckzwh_getTableList = (data) => {
  return http.request("post", "/pubItemReference/query/page", {
    data: data
  });
};
//查询定性参考值
export const xmsz_xmckzwh_getQualitative = (data) => {
  return http.request("post", "/pubItemReference/query/refQualitative", {
    data: data
  });
};
//项目设置-组合项目
//新增
export const xmsz_zhxm_save = (data) => {
  return http.request("post", "/pubItemRelComb/save", {
    data: data
  });
};
//删除
export const xmsz_zhxm_del = (data) => {
  return http.request("post", "/pubItemRelComb/remove/ids", {
    data: data
  });
};
//修改状态
export const xmsz_zhxm_changeStatus = (data) => {
  return http.request("post", "/pubItemRelComb/update/status", {
    data: data
  });
};
//分页查询
export const xmsz_zhxm_getTableList = (data) => {
  return http.request("post", "/pubItemRelComb/query/page", {
    data: data
  });
};
//修改拆分项目
export const xmsz_zhxm_updateMergeReport = (data) => {
  return http.request("post", "/pubItemRelComb/update/mergeReport", {
    data: data
  });
};
// 项目设置-小组仪器分配-分配小组
// 新增pubTestGroupRelItem/save
export const xmsz_fpxz_save = (data) => {
  return http.request("post", "/pubTestGroupRelItem/save", {
    data: data
  });
};
//删除pubTestGroupRelItem/remove/ids
export const xmsz_fpxz_del = (data) => {
  return http.request("post", "/pubTestGroupRelItem/remove/ids", {
    data: data
  });
};
//修改状态
export const xmsz_fpxz_changeStatus = (data) => {
  return http.request("post", "/pubItemRelGroup/update/status", {
    data: data
  });
};
//分页查询 pubTestGroupRelItem/query/page
export const xmsz_fpxz_getTableList = (data) => {
  return http.request("post", "/pubTestGroupRelItem/query/page", {
    data: data
  });
};
//// 项目设置-小组仪器分配-分配仪器
// 新增pubInstrumentRelItem/save
export const xmsz_fpyq_save = (data) => {
  return http.request("post", "/pubInstrumentRelItem/save", {
    data: data
  });
};
//删除 pubInstrumentRelItem/remove/ids
export const xmsz_fpyq_del = (data) => {
  return http.request("post", "/pubInstrumentRelItem/remove/ids", {
    data: data
  });
};
//修改状态
export const xmsz_fpyq_changeStatus = (data) => {
  return http.request("post", "/pubItemRelInstrument/update/status", {
    data: data
  });
};
//分页查询 pubInstrumentRelItem/query/page 
export const xmsz_fpyq_getTableList = (data) => {
  return http.request("post", "/pubInstrumentRelItem/query/page", {
    data: data
  });
};
//项目设置-TAT超时警告
//新增
export const xmsz_tatcsjg_save = (data) => {
  return http.request("post", "/pubItemTat/save", {
    data: data
  });
};
//删除
export const xmsz_tatcsjg_del = (data) => {
  return http.request("post", "/pubItemTat/remove/ids", {
    data: data
  });
};
//修改状态
export const xmsz_tatcsjg_changeStatus = (data) => {
  return http.request("post", "/pubItemTat/update/status", {
    data: data
  });
};
//分页查询
export const xmsz_tatcsjg_getTableList = (data) => {
  return http.request("post", "/pubItemTat/query/page", {
    data: data
  });
};
//项目设置-TAT超时警告-超时类型配置
//新增
export const xmsz_tatcsjg_config_save = (data) => {
  return http.request("post", "/pubItemTatConfig/save", {
    data: data
  });
};
//删除
export const xmsz_tatcsjg_config_del = (data) => {
  return http.request("post", "/pubItemTatConfig/remove/ids", {
    data: data
  });
};
//修改状态
export const xmsz_tatcsjg_config_changeStatus = (data) => {
  return http.request("post", "/pubItemTatConfig/update/status", {
    data: data
  });
};
//分页查询
export const xmsz_tatcsjg_config_getTableList = (data) => {
  return http.request("post", "/pubItemTatConfig/query/page", {
    data: data
  });
};

//项目设置-项目短语
//新增
export const xmsz_xmdy_save = (data) => {
  return http.request("post", "/pubItemPhrase/save", {
    data: data
  });
};
//删除
export const xmsz_xmdy_del = (data) => {
  return http.request("post", "/pubItemPhrase/remove/ids", {
    data: data
  });
};
//修改状态
export const xmsz_xmdy_changeStatus = (data) => {
  return http.request("post", "/pubItemPhrase/update/status", {
    data: data
  });
};
//分页查询
export const xmsz_xmdy_getTableList = (data) => {
  return http.request("post", "/pubItemPhrase/query/page", {
    data: data
  });
};

//仪器设置
//新增
export const yqsz_save = (data) => {
  return http.request("post", "/pubInstrument/save", {
    data: data
  });
};
//删除
export const yqsz_del = (data) => {
  return http.request("post", "/pubInstrument/remove/ids", {
    data: data
  });
};
//修改状态
export const yqsz_changeStatus = (data) => {
  return http.request("post", "/pubInstrument/update/status", {
    data: data
  });
};
//分页查询
export const yqsz_getTableList = (data) => {
  return http.request("post", "/pubInstrument/query/page", {
    data: data
  });
};
//仪器设置-仪器配置
//新增
export const yqsz_yqcfg_save = (data) => {
  return http.request("post", "/pubInstrumentCom/save", {
    data: data
  });
};
//删除
export const yqsz_yqcfg_del = (data) => {
  return http.request("post", "/pubInstrumentCom/remove/ids", {
    data: data
  });
};
//修改状态
export const yqsz_yqcfg_changeStatus = (data) => {
  return http.request("post", "/pubInstrumentCom/update/status", {
    data: data
  });
};
//分页查询
export const yqsz_yqcfg_getTableList = (data) => {
  return http.request("post", "/pubInstrumentCom/query/page", {
    data: data
  });
};
//根据id查询
export const yqsz_yqcfg_getById = (id) => {
  return http.request("get", `/pubInstrumentCom/get/${id}`);
};
//仪器设置-仪器项目
//新增
export const yqsz_yqxm_save = (data) => {
  return http.request("post", "/pubInstrumentRelItem/save", {
    data: data
  });
};
//删除
export const yqsz_yqxm_del = (data) => {
  return http.request("post", "/pubInstrumentRelItem/remove/ids", {
    data: data
  });
};
//修改状态
export const yqsz_yqxm_changeStatus = (data) => {
  return http.request("post", "/pubInstrumentRelItem/update/status", {
    data: data
  });
};
//分页查询
export const yqsz_yqxm_getTableList = (data) => {
  return http.request("post", "/pubInstrumentRelItem/query/page", {
    data: data
  });
};
export const yqsz_yqxm_updateTableItem = (data) => {
  return http.request("post", "/pubInstrumentRelItem/update/content", {
    data: data
  });
};
// 保存仪器 pubInstrumentRelItem/save
export const yqsz_yqxm_saveTableItem = (data) => {
  return http.request("post", "/pubInstrumentRelItem/save", {
    data: data
  });
}

//分发规则
//新增
export const yqsz_ffgz_save = (data) => {
  return http.request("post", "/pubDistributionRule/save", {
    data: data
  });
};
//删除
export const yqsz_ffgz_del = (data) => {
  return http.request("post", "/pubDistributionRule/remove/ids", {
    data: data
  });
};
//修改状态
export const yqsz_ffgz_changeStatus = (data) => {
  return http.request("post", "/pubDistributionRule/update/status", {
    data: data
  });
};
//分页查询
export const yqsz_ffgz_getTableList = (data) => {
  return http.request("post", "/pubDistributionRule/query/page", {
    data: data
  });
};

//专家审核规则
//新增
export const zjshgz_save = (data) => {
  return http.request("post", "/pubProfessorRule/save", {
    data: data
  });
};
//删除
export const zjshgz_del = (data) => {
  return http.request("post", "/pubProfessorRule/remove/ids", {
    data: data
  });
};
//修改状态
export const zjshgz_changeStatus = (data) => {
  return http.request("post", "/pubProfessorRule/update/status", {
    data: data
  });
};
//分页查询
export const zjshgz_getTableList = (data) => {
  return http.request("post", "/pubProfessorRule/query/page", {
    data: data
  });
};
//专家审核规则-规则明细
//新增
export const zjshgz_mx_save = (data) => {
  return http.request("post", "/pubProfessorRuleDetail/save", {
    data: data
  });
};
//删除
export const zjshgz_mx_del = (data) => {
  return http.request("post", "/pubProfessorRuleDetail/remove/ids", {
    data: data
  });
};
//修改状态
export const zjshgz_mx_changeStatus = (data) => {
  return http.request("post", "/pubProfessorRuleDetail/update/status", {
    data: data
  });
};
//分页查询
export const zjshgz_mx_getTableList = (data) => {
  return http.request("post", "/pubProfessorRuleDetail/query/page", {
    data: data
  });
};

//结果状态替换----------------
//分页查询
export const jgztth_getTableList = (data) => {
  return http.request("post", "/pubDrugSensitiveResultStatus/query/page", {
    data: data
  });
};
//新增
export const jgztth_save = (data) => {
  return http.request("post", "/pubDrugSensitiveResultStatus/save", {
    data: data
  });
};
//删除
export const jgztth_del = (data) => {
  return http.request("post", "/pubDrugSensitiveResultStatus/remove/ids", {
    data: data
  });
};
//修改状态
export const jgztth_changeStatus = (data) => {
  return http.request("post", "/pubDrugSensitiveResultStatus/update/status", {
    data: data
  });
};

//导出模板
// export const testExportExcel = (data = {}, fileName) => {
//   return loadingFn(
//     http.request("get", "/main/test/export/excel", {
//       params: data,
//       responseType: 'blob',
//       fileName,
//       fileExt: 'xlsx',
//       // baseURL
//     })
//   );
// };

// TAT配置----------------
// 查询默认配置
export const tat_getDefaultConfig = () => {
  return http.request("get", "/pubTatConfig/query/default");
};
// 分页查询
export const tat_getTableList = (data) => {
  return http.request("post", "/pubTatConfig/query/page", {
    data: data
  });
};
// 保存或更新
export const tat_save = (data) => {
  return http.request("post", "/pubTatConfig/save", {
    data: data
  });
};
// 批量保存或更新
export const tat_saveBatch = (data) => {
  return http.request("post", "/pubTatConfig/save/batch", {
    data: data
  });
};
// 删除
export const tat_del = (data) => {
  return http.request("post", "/pubTatConfig/remove/ids", {
    data: data
  });
};

