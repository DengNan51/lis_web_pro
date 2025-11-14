import { http } from "@/api/index";

// 动态表 新增 post /main/web/dynamic-knowledge
export const mbgl_addDynamicKnowledge = (data) => {
  return http.request("post", "/main/web/dynamic-knowledge", { data: data });
}

/**
 * 更新
 *   PUT /main/web/dynamic-knowledge
 *   接口地址：https://app.apifox.com/link/project/6438500/apis/api-362465817
 */
export const mbgl_updateDynamicKnowledge = (data) => {
  return http.request("put", "/main/web/dynamic-knowledge", { data: data });
}

// 动态表 分页查询动态知识 get /main/web/dynamic-knowledge/page
export const mbgl_getDynamicKnowledgePage = (params) => {
  return http.request("get", "/main/web/dynamic-knowledge/page", { params: params });
}

/**
 * 动态表 批量删除
 *   DELETE /main/web/dynamic-knowledge/ids
 *   接口地址：https://app.apifox.com/link/project/6438500/apis/api-362465814
 */
export const mbgl_deleteDynamicKnowledge = (data) => {
  return http.request("delete", "/main/web/dynamic-knowledge/ids", { data: data });
}

/**
 * 清空
 *   DELETE /main/web/dynamic-knowledge/clear
 *   接口地址：https://app.apifox.com/link/project/6438500/apis/api-371921588
 */
export const mbgl_clearDynamicKnowledge = (data) => {
  return http.request("delete", "/main/web/dynamic-knowledge/clear", { data: data });
}

/**
 * 更新状态
 *   PUT /main/web/dynamic-knowledge/status
 *   接口地址：https://app.apifox.com/link/project/6438500/apis/api-373417046
 */
export const mbgl_updateDynamicKnowledgeStatus = (data) => {
  return http.request("put", "/main/web/dynamic-knowledge/status", { data: data });
}

/**
 * 保存规则
 *   POST /main/web/rules/log
 *   接口地址：https://app.apifox.com/link/project/6438500/apis/api-371383596
 */
export const mbgl_saveRuleLog = (data) => {
  return http.request("post", "/main/web/rules/log", { data: data });
}

/**
 * 模板下载
 *   GET /main/web/dynamic-knowledge/template/{tableId}
 *   接口ID：373367608
 *   接口地址：https://app.apifox.com/link/project/6438500/apis/api-373367608
 */
export const mbgl_downloadTemplate = (data) => {
  return http.request("get", `/main/web/dynamic-knowledge/template/${data.tableId}`, {
    params: data,
    responseType: "blob",
    fileName: '知识元素模板',
    fileExt: 'xlsx',
  });
}

/**
 * 导出
 *   GET /main/web/dynamic-knowledge/export
 *   接口ID：373367607
 *   接口地址：https://app.apifox.com/link/project/6438500/apis/api-373367607
 */
export const mbgl_export = (data) => {
  return http.request("get", `/main/web/dynamic-knowledge/export`, {
    params: data,
    responseType: "blob",
    fileName: '知识元素导出',
    fileExt: 'xlsx',
  });
}

/**
 * 导入
 *   POST /main/web/dynamic-knowledge/import
 *   接口ID：373367609
 *   接口地址：https://app.apifox.com/link/project/6438500/apis/api-373367609
 */
//知识明细列表-导入
export const mbgl_import = (ruleId,tableId,data) => {
  return http.request(
      "post",
      `/main/web/dynamic-knowledge/import?ruleId=${ruleId}&tableId=${tableId}`,
      {data: data},
      {
          headers: {
              "Content-Type": "multipart/form-data",
          },
      }
  );
};

