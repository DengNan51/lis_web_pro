/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-29 17:37:03
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-21 16:28:54
 * @FilePath: \lis_web\src\api\server\zk\Zkjcsjwh.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { http } from "@/api/index";

//质控物及批号----------------------------------------------------------------------------------
//质控物及批号---质控物分页查询
export const zkw_getTableList = (data) => {
  return http.request("post", "/qc/base/material/page", {
    data: data
  });
};
//质控物及批号---新增质控物
export const zkw_add = (data) => {
  return http.request("post", "/qc/base/material", {
    data: data
  });
};
//质控物及批号---编辑质控物
export const zkw_edit = (data) => {
  return http.request("PUT", `/qc/base/material/${data.id}`, {
    data: data
  });
};
//质控物及批号---删除质控物
export const zkw_delete = (data) => {
  return http.request("DELETE", `/qc/base/material/${data.id}`, {
    data: data
  });
};

//质控物及批号---批号分页查询
export const ph_getTableList = (data) => {
  return http.request("post", "/qc/base/material/batch/page", {
    data: data
  });
};
//质控物及批号---批号列表查询（不分页，仅返回有效期内的批号）
export const ph_getBatchList = (data) => {
  return http.request("get", "/qc/base/material/batch/list", {
    params: data
  });
};
//质控物及批号---新增批号
export const ph_add = (data) => {
  return http.request("post", "/qc/base/material/batch", {
    data: data
  });
};
//质控物及批号---编辑批号
export const ph_edit = (data) => {
  return http.request("PUT", `/qc/base/material/batch/${data.id}`, {
    data: data
  });
};
//质控物及批号---删除批号
export const ph_delete = (data) => {
  return http.request("DELETE", `/qc/base/material/batch/${data.id}`, {
    data: data
  });
};

//仪器质控物-项目----------------------------------------------------------------------------------
//仪器质控物-项目---仪器质控物分页查询
export const yqzkw_getTableList = (data) => {
  return http.request("post", "/qc/base/instrumentQcMaterial/page", {
    data: data
  });
};
//仪器质控物-项目---新增仪器质控物
export const yqzkw_add = (data) => {
  return http.request("post", "/qc/base/instrumentQcMaterial", {
    data: data
  });
};
//仪器质控物-项目---编辑仪器质控物
export const yqzkw_edit = (data) => {
  return http.request("PUT", `/qc/base/instrumentQcMaterial/${data.id}`, {
    data: data
  });
};
//仪器质控物-项目---删除仪器质控物
export const yqzkw_delete = (data) => {
  return http.request("DELETE", `/qc/base/instrumentQcMaterial/${data.id}`, {
    data: data
  });
};
//仪器质控物-项目---根据id查询仪器质控物    （质控基础数据维护模块 暂时用不上）
export const yqzkw_getById = (data) => {
  return http.request("GET", `/qc/base/instrumentQcMaterial/${data.id}`, {
    data: data
  });
};

//仪器质控物-项目---质控项目/检验方法/质控项目审核设置/质控项目质控规则
//仪器质控物-项目---质控项目/检验方法/质控项目审核设置/质控项目质控规则---根据仪器质控物id分页查询项目 /qc/base/instrumentQcMaterial/item/page （质控项目、检验方法、质控项目审核设置-质控项目质控规则 的列表都是这个接口）
export const yqzkw_getProjectList = (data) => {
  return http.request("post", `/qc/base/instrumentQcMaterial/item/page`, {
    data: data
  });
};
//查询仪器质控物未关联的项目列表 post /qc/base/instrumentQcMaterial/item/available
export const yqzkw_getAvailableProjects = (data) => {
  return http.request("post", `/qc/base/instrumentQcMaterial/item/available`, {
    data: data
  });
};

//仪器质控物-项目---质控项目/检验方法/质控项目审核设置/质控项目质控规则---新增仪器质控物项目
export const yqzkw_addProject = (data) => {
  return http.request("post", `/qc/base/instrumentQcMaterial/item`, {
    data: data
  });
};
//仪器质控物-项目---质控项目/检验方法/质控项目审核设置/质控项目质控规则---编辑仪器质控物项目   （相当于是保存接口）
export const yqzkw_editProject = (data) => {
  return http.request("PUT", `/qc/base/instrumentQcMaterial/item`, {
    data: data
  });
};
//仪器质控物-项目---质控项目/检验方法/质控项目审核设置/质控项目质控规则---根据id删除仪器质控物项目（删除仪器质控物项目）
export const yqzkw_deleteProject = (data) => {
  return http.request("DELETE", `/qc/base/instrumentQcMaterial/item`, {
    data: data
  });
};
//仪器质控物-项目---质控项目/检验方法/质控项目审核设置/质控项目质控规则---根据仪器质控物项目ID分页查询质控规则列表  （已选规则的列表）
export const yqzkw_getProjectById = (data) => {
  return http.request("GET", `/qc/base/instrumentQcMaterial/item/rule/${data.instQcMatItemId}`, {
    data: data
  });
};
//查询仪器质控物项目未添加的规则组列表 get /qc/base/instrumentQcMaterial/item/rule/available/{instQcMatItemId}
export const yqzkw_getAvailableRulesApi = (data) => {
  return http.request("GET", `/qc/base/instrumentQcMaterial/item/rule/available/${data.instQcMatItemId}`, {});
};

//仪器质控物-项目---质控项目质控规则---仪器质控物项目新增规则 /qc/base/instrumentQcMaterial/item/rule
export const yqzkw_addRule = (data) => {
  return http.request("post", `/qc/base/instrumentQcMaterial/item/rule`, {
    data: data
  });
};
//仪器质控物-项目---质控项目质控规则---移除 /instrumentQcMaterial/item/rule/delete
// @NotNull(message = "仪器质控物项目ID不能为空") private Long instQcMatItemId;
// @NotNull(message = "规则组ID不能为空") private Long ruleGroupId
export const yqzkw_deleteRule = (data) => {
  return http.request("DELETE", `/qc/base/instrumentQcMaterial/item/rule/delete`, {
    data: data
  });
};
//仪器质控物-项目---质控项目---根据仪器质控物ID和项目ID查询靶值信息(查看批号靶值标准差)
export const yqzkw_getBatchTargetStdDev = (data) => {
  return http.request("post", "/qc/base/instrument/item/targetValue", {
    data: data
  });
};
//仪器质控物-项目---检验方法---仪器质控物项目查询默认结果单位下拉列表(默认结果单位)
export const yqzkw_getDefaultResultUnit = (data) => {
  return http.request("GET", `/qc/base/instrumentQcMaterial/item/unitList`, {
    data: data
  });
};

//质控规则----------------------------------------------------------------------------------
//质控规则---分页查询规则列表 /qc/base/rule/page
export const zkgz_getTableList = (data) => {
  return http.request("post", "/qc/base/rule/page", {
    data: data
  });
};
//质控规则---新增规则 /qc/base/rule
export const zkgz_add = (data) => {
  return http.request("post", "/qc/base/rule", {
    data: data
  });
};
//质控规则---编辑规则 /qc/base/rule
export const zkgz_edit = (data) => {
  return http.request("PUT", `/qc/base/rule`, {
    data: data
  });
};
//质控规则---删除规则 /qc/base/rule/{id}
export const zkgz_delete = (data) => {
  return http.request("DELETE", `/qc/base/rule/${data.id}`, {
    data: data
  });
};
//质控规则---规则组--查询规则组列表 get /qc/base/rule/group/list
export const zkgz_getRuleGroupList = (data) => {
  return http.request("get", `/qc/base/rule/group/list`, {
    data: data
  });
};
//质控规则---规则组--新增规则组 post /qc/base/rule/group
export const zkgz_addRuleGroup = (data) => {
  return http.request("post", "/qc/base/rule/group", {
    data: data
  });
};
//质控规则---规则组--编辑规则组 put /qc/base/rule/group
export const zkgz_editRuleGroup = (data) => {
  return http.request("put", "/qc/base/rule/group", {
    data: data
  });
};
//质控规则---规则组--删除规则组 delete /qc/base/rule/group/{id}
export const zkgz_deleteRuleGroup = (data) => {
  return http.request("delete", `/qc/base/rule/group/${data.id}`, {
    data: data
  });
};

//批号靶值标准差----------------------------------------------------------------------------------
//批号靶值标准差---根据仪器ID查询仪器质控物列表 get /qc/base/instrumentQcMaterial/list/{instrumentId}
export const phzbzc_getInstrumentQcMaterialList = (data) => {
  return http.request("get", `/qc/base/instrumentQcMaterial/list`, {
    params: data
  });
};
//靶值标准差---仪器质控物批号关联查询 post /qc/base/instrumentQcMaterial/batch/page
export const phzbzc_getBatchPage = (data) => {
  return http.request("post", `/qc/base/instrumentQcMaterial/batch/page`, {
    data: data
  });
};
//靶值标准差---根据ID查询仪器质控物批号关联详情 get /qc/base/instrumentQcMaterial/batch/{id}
export const phzbzc_getBatchById = (data) => {
  return http.request("get", `/qc/base/instrumentQcMaterial/batch/${data.id}`, {
    data: data
  });
};
//靶值标准差---新增仪器质控物批号关联 post /qc/base/instrumentQcMaterial/batch
export const phzbzc_addBatch = (data) => {
  return http.request("post", `/qc/base/instrumentQcMaterial/batch`, {
    data: data
  });
};
//靶值标准差---编辑仪器质控物批号关联 put /qc/base/instrumentQcMaterial/batch
export const phzbzc_editBatch = (data) => {
  return http.request("put", `/qc/base/instrumentQcMaterial/batch`, {
    data: data
  });
};
//靶值标准差---根据ID删除仪器质控物批号关联 delete /qc/base/instrumentQcMaterial/batch/{id}
export const phzbzc_deleteBatch = (data) => {
  return http.request("delete", `/qc/base/instrumentQcMaterial/batch/${data.id}`, {
    data: data
  });
};
//靶值标准差---根据批号ID分页查询周期(靶值标准差列表) POST /qc/base/batch/period
export const phzbzc_getTargetStdDevByBatchId = (data) => {
  return http.request("post", `/qc/base/batch/period`, {
    data: data
  });
};
//靶值标准差---分页查询时间段明细 （靶值标准差的某条详情列表接口查询） post /qc/base/period/detail/page
export const phzbzc_getTargetStdDevDetailPage = (data) => {
  return http.request("post", `/qc/base/period/detail/page`, {
    data: data
  });
};
//靶值标准差---根据批号ID分页查询定性配置（定性列表） post  /qc/base/batch/qualitative/page
export const phzbzc_getQualitativePage = (data) => {
  return http.request("post", `/qc/base/batch/qualitative/page`, {
    data: data
  });
};
//靶值标准差---根据仪器质控物ID返回初始化时间段配置 get /qc/base/instrumentQcMaterial/initialPeriodConfig/{instrumentQcMaterialId}/{batchId}
export const phzbzc_getInitConfig = (data) => {
  return http.request("get", `/qc/base/instrumentQcMaterial/initialPeriodConfig/${data.instrumentQcMaterialId}/${data.batchId}`, {
    data: data
  });
};
//靶值标准差---根据时间段配置ID查询详情 get /qc/base/period/config/{id}
export const phzbzc_getConfigById = (data) => {
  return http.request("get", `/qc/base/period/config/${data.id}`, {
    data: data
  });
};
//靶值标准差---根据批号ID删除定性时间段配置 delete /qc/base/qualitative/period/batch/{batchId}
export const phzbzc_deleteQualitativeByBatch = (data) => {
  return http.request("delete", `/qc/base/qualitative/period/batch/${data.id}`, {
    data: data
  });
};
//靶值标准差---计算靶值标准差CV值 post /qc/base/cv/calculate
export const phzbzc_calculateCv = (data) => {
  return http.request("post", `/qc/base/cv/calculate`, {
    data: data
  });
};
//靶值标准差---删除时间段配置 delete /qc/base/period/config/{id}
export const phzbzc_deleteTargetStdDevConfig = (data) => {
  return http.request("delete", `/qc/base/period/config/${data.id}`, {
    data: data
  });
};
//靶值标准差---保存时间段配置 post /qc/base/period/config
export const phzbzc_saveConfig = (data) => {
  return http.request("post", `/qc/base/period/config`, {
    data: data
  });
};
//靶值标准差---编辑时间段配置 put /qc/base/period/config
export const phzbzc_editConfig = (data) => {
  return http.request("put", `/qc/base/period/config`, {
    data: data
  });
};
//靶值标准差---查询上次批号设置值 get /qc/base/period/lastSettings}
export const phzbzc_getLastSettings = (data) => {
  return http.request("get", `/qc/base/period/lastSettings/${data.materialBatchId}`, {
    // params: data
  });
};

// 参数设置----------------------------------------------------------------------------------
//参数设置---查询质控图展示参数列表 /qc/base/chart/display/param/list/{orgId}
export const cjs_getTableList = (data) => {
  return http.request("get", `/qc/base/chart/display/param/list/${data.orgId}`, {
    data: data
  });
};
//参数设置---批量编辑质控图展示参数 put /qc/base/chart/display/param
export const cjs_editTableList = (data) => {
  return http.request("put", `/qc/base/chart/display/param`, {
    data: data
  });
};

//试剂校准液----------------------------------------------------------------------------------
//试剂校准液---分页查询仪器项目列表 /qc/base/instrument/item/page
export const sjjzy_getTableList = (data) => {
  return http.request("post", "/qc/base/instrument/item/page", {
    data: data
  });
};
//试剂校准液---根据项目ID分页查询试剂/校准液 /qc/base/instrument/item/reagent/page
export const sjjzy_getSjOrJzyListById = (data) => {
  return http.request("post", "/qc/base/instrument/item/reagent/page", {
    data: data
  });
};

//试剂校准液---新增试剂/校准液 /qc/base/instrument/item/reagent
export const sjjzy_addSjOrJzy = (data) => {
  return http.request("post", "/qc/base/instrument/item/reagent", {
    data: data
  });
};
//试剂校准液---编辑试剂/校准液 /qc/base/instrument/item/reagent
export const sjjzy_editSjOrJzy = (data) => {
  return http.request("PUT", `/qc/base/instrument/item/reagent`, {
    data: data
  });
};
//试剂校准液---根据id删除试剂/校准液 /qc/base/instrument/item/reagent
export const sjjzy_deleteSjOrJzy = (data) => {
  return http.request("DELETE", `/qc/base/instrument/item/reagent/${data.id}`, {
    data: data
  });
};
