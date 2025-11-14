/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-17 11:23:13
 * @LastEditors: fmr 2981759756@qq.com
 * @LastEditTime: 2025-06-24 16:31:00
 * @FilePath: \hisDom\src\api\api.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { http } from "@/api/index";

import { loadingFn } from "@/api/api.js";


// 【机构】角色权限左侧列表查询角色 /ins/privilege/role/list
export const InsPrivilegeRoleList = (data) => {
    return http.request("post", "/sys/his/ins/privilege/role/list", {
        data: data,
    });
};

// 【机构】角色权限左侧列表添加，启用，停用，逻辑删除角色  /ins/privilege/role/merge
export const insPrivilegeRoleMerge = (data) => {
    return http.request("post", "/sys/his/ins/privilege/role/merge", {
        data: data,
    });
};

//【机构】获取用户树 /ins/privilege/tree
export const insPrivilegeTree = (data) => {
    return http.request("post", "/sys/his/ins/privilege/tree", {
        data: data,
    });
};

//【机构】角色权限-菜单权限-授权 /ins/privilege/role/mandateRoleMenu
export const insPrivilegeRoleMandateRoleMenu = (data) => {
    return http.request("post", "/sys/his/ins/privilege/role/mandateRoleMenu", {
        data: data,
    });
};
//角色下拉
export const querySysRoleListAll = (data) => {
  return http.request("get", "main/web/sysRole/listAll", {
    params: data,
  });
};






//角色权限

// const baseURL = 'http://192.168.1.68:8180/main/'
//角色列表
export const querySysRolePage = (data) => {
    return http.request("post", "/main/web/sysRole/page", {
        data,
        // baseURL
    });
};

// 新增或编辑角色
export const sysRoleSaveOrUpdate = (data) => {
    return http.request("post", "/main/web/sysRole/saveOrUpdate", {
        data,
        // baseURL
    });
};

// 删除角色
export const sysRoleDelete = (roleId) => {
    return http.request("get", "/main/web/sysRole/delete",   {
        params: { roleId },
        // baseURL
    });
};

// 取消授权
export const sysRoleCancelAuth = (data) => {
    return http.request("post", "/main/web/sysRole/cancelAuth", {
        data: data,
        // baseURL
    });
};

// 保存数据权限
export const sysRoleSaveRoleDept = (data) => {
    return http.request("post", "/main/web/sysRole/saveRoleDept", {
        data,
        // baseURL
    });
};

// 已分配用户列表
export const sysRoleAssignedUserList = (params) => {
    return http.request("get", "/main/web/sysRole/assignedUserList", {
        params,
        // baseURL
    });
};

// 未分配用户列表
export const sysRoleUnassignedUserList = (params) => {
    return http.request("get", "/main/web/sysRole/unassignedUserList", {
        params,
        // baseURL
    });
};

// 部门选中状态
export const sysRoleFindDeptListByRoleId = (roleId) => {
    return http.request("get", "/main/web/sysRole/findDeptListByRoleId", {
        params: { roleId },
        // baseURL
    });
};

// 菜单选中状态
export const sysRoleFindMenuListByRoleId = (roleId) => {
    return http.request("get", "/main/web/sysRole/findMenuListByRoleId", {
        params: { roleId },
        // baseURL
    });
};

// 获取科室树列表
export const sysDeptTreeList = (data) => {
    return http.request("post", "/main/web/sysDept/treeList", {
        data,
        // baseURL
    });
};

// 获取菜单树列表
export const sysMenuTreeList = (data) => {
    return http.request("post", "/main/web/sysMenu/treeList", {
        data,
        // baseURL
    });
};

// 保存菜单权限
export const sysRoleSaveRoleMenu = (data) => {
    return http.request("post", "/main/web/sysRole/saveRoleMenu", {
        data,
        // baseURL
    });
};

// 保存分配用户(添加用户弹窗保存)
export const sysRoleSaveUserRole = (data) => {
    return http.request("post", "/main/web/sysRole/saveUserRole", {
        data,
        // baseURL
    });
};