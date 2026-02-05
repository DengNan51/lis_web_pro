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
// 查询 table 下的各个列的默认值
export const tab_defaultValue= (data) => {
  return http.request("post", "/sampleProcess/microItem/column/defaultValue", {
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
// 一般结果-项目处理-选中项目复查
export const ybjg_xmcl_itemRecheck= (data) => {
  return http.request("post", "/sampleProcess/microItem/itemProcess/itemRecheck", {
    data
  });
}
// 一般结果-项目处理-选中项目取消复查
export const ybjg_xmcl_itemRecheckUndo= (data) => {
  return http.request("post", "/sampleProcess/microItem/itemProcess/itemRecheck/undo", {
    data
  });
}
// 一般结果-项目处理-整单复查
export const ybjg_xmcl_itemSampleRecheck= (data) => {
  return http.request("post", "/sampleProcess/microItem/itemProcess/sampleRecheck", {
    data
  });
}
// 一般结果-项目处理-取消整单复查
export const ybjg_xmcl_itemSampleRecheckUndo= (data) => {
  return http.request("post", "/sampleProcess/microItem/itemProcess/sampleRecheck/undo", {
    data
  });
}
// 一般结果-项目处理-整单双向重发
export const ybjg_xmcl_itemBothRecheck= (data) => {
  return http.request("post", "/sampleProcess/microItem/itemProcess/bothRecheck", {
    data
  });
}
// 一般结果-项目处理-空结果双向重发
export const ybjg_xmcl_itemEmptyItemRecheck= (data) => {
  return http.request("post", "/sampleProcess/microItem/itemProcess/emptyItemRecheck", {
    data
  });
}
// 一般结果-项目处理-删除空结果项目
export const ybjg_xmcl_deleteEmptyItem= (data) => {
  return http.request("post", "/sampleProcess/microItem/itemProcess/deleteEmptyItem", {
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
//接种-自动新增接种
export const jz_autoAddList= (data) => {
  return http.request("post", "/sampleProcess/microItem/inoculation/autoAddList", {
    data
  });
}