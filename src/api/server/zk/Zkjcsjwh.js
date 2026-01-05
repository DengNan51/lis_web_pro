/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-29 17:37:03
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-05 15:17:32
 * @FilePath: \lis_web\src\api\server\zk\Zkjcsjwh.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { http } from "@/api/index";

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

//仪器质控物-项目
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
//仪器质控物-项目---根据id查询仪器质控物
export const yqzkw_getById = (data) => {
  return http.request("GET", `/qc/base/instrumentQcMaterial/${data.id}`, {
    data: data
  });
};

//仪器质控物-项目---质控项目
//仪器质控物-项目---质控项目---根据仪器质控物id分页查询项目
export const yqzkw_getProjectList = (data) => {
  return http.request("post", `/qc/base/instrumentQcMaterial/${data.id}/project/page`, {
    data: data
  });
};
//仪器质控物-项目---质控项目---新增仪器质控物项目
export const yqzkw_addProject = (data) => {
  return http.request("post", `/qc/base/instrumentQcMaterial/item`, {
    data: data
  });
};
//仪器质控物-项目---质控项目---编辑仪器质控物项目
export const yqzkw_editProject = (data) => {
  return http.request("PUT", `/qc/base/instrumentQcMaterial/item`, {
    data: data
  });
};
//仪器质控物-项目---质控项目---根据id删除仪器质控物项目（删除仪器质控物项目）
export const yqzkw_deleteProject = (data) => {
  return http.request("DELETE", `/qc/base/instrumentQcMaterial/item/${data.id}`, {
    data: data
  });
};
//仪器质控物-项目---质控项目---根据仪器质控物项目ID分页查询质控规则列表
export const yqzkw_getProjectById = (data) => {
  return http.request("GET", `/qc/base/instrumentQcMaterial/item/rule/${data.instQcMatItemId}`, {
    data: data
  });
};



