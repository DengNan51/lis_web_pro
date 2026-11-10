import { http } from "@/api/index";

// 查询当前机构的模板分类，用于展示分类路径。
export const getTemplateCategories = () => http.request("get", "/system/printTemplate/categories");
// 查询当前机构可选的打印模板。
export const getPrintTemplates = () => http.request("get", "/system/printTemplate/list");
