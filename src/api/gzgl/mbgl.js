import { http } from "@/api/index";


// 分页查询 get /main/web/templates/page
export const mbgl_getTableList = (data) => {
  return http.request("get", "/main/web/templates/page", {
    params: data,
  })
}
// 获取模板常量 get /main/web/templates/constants
export const mbgl_getTemplateConstants = (data) => {
  return http.request("get", "/main/web/templates/constants", {})
}

// 新增或修改 post /main/web/templates
export const mbgl_addOrUpdate = (data) => {
  return http.request("post", "/main/web/templates", { data: data });
}

// 查询模板详情 get /main/web/templates/{templateId}
export const mbgl_getTemplateDetail = (data) => {
  return http.request("get", `/main/web/templates/${data.templateId}`, { data: data })
}

// 删除模板 DELETE /main/web/templates/{templateId}
export const mbgl_deleteTemplate = (data) => {
  return http.request("delete", `/main/web/templates/${data.templateId}`, { data: data })
}

// 修改状态 put /main/web/templates/status/{templateId}
export const mbgl_updateTemplateStatus = (data) => {
  return http.request("put", `/main/web/templates/status/${data.templateId}`, { data: data })
}
