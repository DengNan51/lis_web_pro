import { http } from "@/api/index";
//tab下公用-----------------------------------------------------------
// 查询 table 类型
export const tab_table_type= (data) => {
  return http.request("post", "/sampleProcess/microItem/table/get", {
    data
  });
}
// 查询 table 下的列表的列属性
export const tab_column_property= (data) => {
  return http.request("post", "/sampleProcess/microItem/column/get", {
    data
  });
}
// 查询 table 下的列表的列属性--微生物历史对比处用
export const tab_column_property_historical = (data) => {
  return http.request("post", "/sampleProcess/microItem/historical/column/get", {
    data
  });
}
// 查询 table 下的各个列的默认值
export const tab_defaultValue= (data) => {
  return http.request("post", "/sampleProcess/microItem/column/defaultValue", {
    data
  });
}


//操作处理-警告于危急值共用----------------------------------------------
// 警告与危急值 查询
export const jgywjz_query = (data) => {
  return http.request("post", "/sampleProcess/microItem/alert/get", {
    data
  });
}
// 警告与危急值 保存
export const jgywjz_save = (data) => {
  return http.request("post", "/sampleProcess/microItem/alert/save", {
    data
  });
}
// 警告与危急值 发送
export const jgywjz_sent = (data) => {
  return http.request("post", "/sampleProcess/microItem/alert/sent", {
    data
  });
}


//细菌评语/审核意见共用-------------------------------------------------
// 细菌评语 查询
export const xjpy_query= (data) => {
  return http.request("post", "/sampleProcess/microItem/germComment/get", {
    data
  });
}
// 细菌评语 保存
export const xjpy_save= (data) => {
  return http.request("post", "/sampleProcess/microItem/germComment/save", {
    data
  });
}
// 审核意见 查询
export const shyj_query= (data) => {
  return http.request("post", "/sampleProcess/microItem/auditComment/get", {
    data
  });
}
// 审核意见 保存
export const shyj_save= (data) => {
  return http.request("post", "/sampleProcess/microItem/auditComment/save", {
    data
  });
}
// 审核意见 耐药表型 下拉框列表
export const shyj_resistanceList= (data) => {
  return http.request("post", "/sampleProcess/microItem/auditComment/resistanceList", {
    data
  });
}


// 检验过程报阳/取消报阳公用----------------------------------------------
// 检验过程报阳
export const jygc_positive = (data) => {
  return http.request("post", "/sampleProcess/microItem/positive", {
    data
  });
}
// 检验过程取消报阳
export const jygc_undoPositive = (data) => {
  return http.request("post", "/sampleProcess/microItem/undoPositive", {
    data
  });
}

// 一级报告
export const micro_firstLevelReport = (data) => {
  return http.request("post", "/sampleProcess/microItem/firstLevelReport", {
    data
  });
}
// 取消一级报告
export const micro_cancelFirstLevelReport = (data) => {
  return http.request("post", "/sampleProcess/microItem/cancelFirstLevelReport", {
    data
  });
}
// 二级报告
export const micro_secondLevelReport = (data) => {
  return http.request("post", "/sampleProcess/microItem/secondLevelReport", {
    data
  });
}
// 取消二级报告
export const micro_cancelSecondLevelReport = (data) => {
  return http.request("post", "/sampleProcess/microItem/cancelSecondLevelReport", {
    data
  });
}



//一般结果--------------------------------------------------------------
// 一般结果-列表
export const ybjg_list = (data) => {
  return http.request("post", "/sampleProcess/microItem/list", {
    data
  });
}
// 一般结果-保存
export const ybjg_save = (data) => {
  return http.request("post", "/sampleProcess/microItem/save", {
    data
  });
}
// 一般结果-删除
export const ybjg_delete= (data) => {
  return http.request("post", "/sampleProcess/microItem/delete", {
    data
  });
}
// 一般结果-查询未添加项目
export const ybjg_unsetList= (data) => {
  return http.request("post", "/sampleProcess/microItem/unsetList", {
    data
  });
}
// 一般结果-新增项目
export const ybjg_add= (data) => {
  return http.request("post", "/sampleProcess/microItem/add", {
    data
  });
}
// 一般结果-文本查询
export const ybjg_generalResult = (data) => {
  return http.request("post", "/sampleProcess/microItem/generalResult", {
    data
  });
}
// 一般结果-文本保存
export const ybjg_generalResult_save = (data) => {
  return http.request("post", "/sampleProcess/microItem/generalResult/save", {
    data
  });
}

// 微生物结果模板--------------------------------------------------------------
// 查询微生物结果模板列表
export const microTemplateList = (data) => {
  return http.request("post", "/pubMicroTemplate/template/list", {
    data
  });
}
// 保存微生物结果模板列表
export const microTemplateSave = (data) => {
  return http.request("post", "/pubMicroTemplate/template/save", {
    data
  });
}
// 删除微生物结果模板
export const microTemplateDelete = (data) => {
  return http.request("post", "/pubMicroTemplate/template/delete", {
    data
  });
}
// 查询微生物结果模板详情列表
export const microTemplateDetailList = (data) => {
  return http.request("post", "/pubMicroTemplate/templateDetailList/list", {
    data
  });
}
// 保存微生物结果模板详情列表
export const microTemplateDetailSave = (data) => {
  return http.request("post", "/pubMicroTemplate/templateDetailList/save", {
    data
  });
}
// 删除微生物结果模板详情列表
export const microTemplateDetailDelete = (data) => {
  return http.request("post", "/pubMicroTemplate/templateDetailList/delete", {
    data
  });
}



//涂片--------------------------------------------------------------
// 涂片-列表
export const tp_list= (data) => {
  return http.request("post", "/sampleProcess/microItem/smear/list", {
    data
  });
}
// 涂片-删除
export const tp_delete= (data) => {
  return http.request("post", "/sampleProcess/microItem/smear/delete", {
    data
  });
}
// 涂片-保存
export const tp_save= (data) => {
  return http.request("post", "/sampleProcess/microItem/smear/save", {
    data
  });
}
// 涂片-批量新增
export const tp_batchSave= (data) => {
  return http.request("post", "/sampleProcess/microItem/smear/batchSave", {
    data
  });
}




//接种---------------------------------------------------------------
//接种-列表
export const jz_list= (data) => {
  return http.request("post", "/sampleProcess/microItem/inoculation/list", {
    data
  });
}
//接种-删除
export const jz_delete= (data) => {
  return http.request("post", "/sampleProcess/microItem/inoculation/delete", {
    data
  });
}
//接种-保存
export const jz_save= (data) => {
  return http.request("post", "/sampleProcess/microItem/inoculation/save", {
    data
  });
}
//接种-批量新增
export const jz_batchSave= (data) => {
  return http.request("post", "/sampleProcess/microItem/inoculation/batchSave", {
    data
  });
}
//接种-自动新增接种
export const jz_autoAddList= (data) => {
  return http.request("post", "/sampleProcess/microItem/inoculation/autoAddList", {
    data
  });
}
//接种-查询培养基下拉列表
export const jz_pubCulture_list= (data) => {
  return http.request("post", "/pubCulture/query/list", {
    data
  });
}

//培养观察-------------------------------------------------------------
//培养观察列表
export const pygc_list= (data) => {
  return http.request("post", "/sampleProcess/microItem/observation/list", {
    data
  });
}
//培养观察 删除
export const pygc_delete= (data) => {
  return http.request("post", "/sampleProcess/microItem/observation/delete", {
    data
  });
}
// 培养观察 列表保存
export const pygc_save= (data) => {
  return http.request("post", "/sampleProcess/microItem/observation/save", {
    data
  });
}


// 鉴定-------------------------------------------------------------
// 鉴定 列表
export const jd_list= (data) => {
  return http.request("post", "/sampleProcess/microItem/microbeItem/list", {
    data
  });
}
// 鉴定 删除
export const jd_delete= (data) => {
  return http.request("post", "/sampleProcess/microItem/microbeItem/delete", {
    data
  });
}
// 鉴定 保存
export const jd_save= (data) => {
  return http.request("post", "/sampleProcess/microItem/microbeItem/save", {
    data
  });
}
// 鉴定-批量新增
export const jd_batchSave= (data) => {
  return http.request("post", "/sampleProcess/microItem/microbeItem/batchSave", {
    data
  });
}
// 鉴定 查询药敏组
export const jd_drugSensitive_list= (data) => {
  return http.request("post", "/sampleProcess/microItem/drugSensitive/list", {
    data
  });
}
// 鉴定 通过药敏组查询微生物
export const jd_microListt= (data) => {
  return http.request("post", "/sampleProcess/microItem/drugSensitive/microList", {
    data
  });
}


// 药敏-------------------------------------------------------------
// 药敏 列表
export const ym_list= (data) => {
  return http.request("post", "/sampleProcess/microItem/sensitivity/list", {
    data
  });
}
// 药敏 删除
export const ym_delete= (data) => {
  return http.request("post", "/sampleProcess/microItem/sensitivity/delete", {
    data
  });
}
// 药敏 保存
export const ym_save= (data) => {
  return http.request("post", "/sampleProcess/microItem/sensitivity/save", {
    data
  });
}
// 药敏结果 默认抗生素列表（引用默认抗生素）
export const ym_defaultAntibiotic_list= (data) => {
  return http.request("post", "/sampleProcess/microItem/sensitivity/defaultAntibiotic/list", {
    data
  });
}
// 药敏结果 抗生素列表（+抗生素）
export const ym_antibiotic_list= (data) => {
  return http.request("post", "/sampleProcess/microItem/sensitivity/antibiotic/list", {
    data
  });
}
//药敏结果 查询药敏状态
export const ym_antibiotic_status= (data) => {
  return http.request("post", "/sampleProcess/microItem/sensitivity/antibiotic/status", {
    data
  });
}


// 历史对比-------------------------------------------------------------
// 检验过程-查询历史样本（左侧列表）
export const lsdb_left_list= (data) => {
  return http.request("post", "/sampleProcess/microItem/historical/sample/list", {
    data
  });
}
// 药敏-查询历史鉴定结果（查询药敏tab 上方列表）
export const lsdb_sensitive_list= (data) => {
  return http.request("post", "/sampleProcess/microItem/historical/sensitive/list", {
    data
  });
}
//药敏-查询table 动态列
export const lsdb_sensitive_column= (data) => {
  return http.request("post", "/sampleProcess/microItem/historical/sensitive/column/get", {
    data
  });
}
// 药敏-查询结果列表
export const lsdb_resultList= (data) => {
  return http.request("post", "/sampleProcess/microItem/historical/sensitive/resultList", {
    data
  });
}
