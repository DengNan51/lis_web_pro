

import { http } from "@/api/index";

import { loadingFn } from "@/api/api.js";

// 【机构】人员权限左侧列表展示人员  /ins/privilege/user/list
export const insPrivilegeUserList = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/list", {
    data: data,
  });
};

// 【机构】中间对应人员角色权限列表   /ins/privilege/role/list/userRole
export const insPrivilegeRoleListUserRole = (data) => {
  return http.request("post", "/sys/his/ins/privilege/role/list/userRole", {
    data: data,
  });
};

// 【机构】获取用户树  /ins/privilege/tree
export const insPrivilegeTree = (data) => {
  return http.request("post", "/sys/his/ins/privilege/tree", {
    data: data,
  });
};

// 【机构】人员权限-角色授权-授权  /ins/privilege/user/mandateUserRole
export const insPrivilegeUserMandateUserRole = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/mandateUserRole", {
    data: data,
  });
};

//【机构】人员权限-角色授权-复制角色权限  /ins/privilege/user/copyRole
export const insPrivilegeUserCopyRole = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/copyRole", {
    data: data,
  });
};

//【机构】人员权限-人员授权-授权  /ins/privilege/user/mandateUserMenu
export const insPrivilegeUserMandateUserMenu = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/mandateUserMenu", {
    data: data,
  });
};

// 【机构】人员权限-人员授权-复制用户权限  /ins/privilege/user/copyUser
export const insPrivilegeUserCopyUser = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/copyUser", {
    data: data,
  });
};

// 【机构】人员权限-业务授权-列表  /ins/privilege/user/businessView
export const insPrivilegeUserBusinessView = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/businessView", {
    data: data,
  });
};

// 【机构】人员权限-业务授权-授权  /ins/privilege/user/mandateBusiness
export const insPrivilegeUserMandateBusiness = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/mandateBusiness", {
    data: data,
  });
};

// 【机构】【机构】人员权限-业务授权-复制权限 /ins/privilege/user/copyBusiness
export const insPrivilegeUserCopyBusiness = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/copyBusiness", {
    data: data,
  });
};

//【机构】人员权限-登录科室授权-中间列表根据系统获取科室列表 /ins/privilege/user/list/sysDept
export const insPprivilegeUserListSysDept = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/list/sysDept", {
    data: data,
  });
};

// 【机构】人员权限-登录科室授权-右侧列表  /ins/privilege/user/deptView
export const insPrivilegeUserDeptView = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/deptView", {
    data: data,
  });
};

// 【机构】人员权限-登录科室权限-授权  /ins/privilege/user/mandateDeptSys
export const insPrivilegeUserMandateDeptSys = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/mandateDeptSys", {
    data: data,
  });
};

// 【机构】人员权限-登录科室授权-复制登录科室权限  /ins/privilege/user/copyDept
export const insPrivilegeUseCopyDept = (data) => {
  return http.request("post", "/sys/his/ins/privilege/user/copyDept", {
    data: data,
  });
};

// 【机构】根据层级获取单层目录 /ins/privilege/dept/menu
export const insPrivilegeMenu = (data) => {
  return http.request("post", "/sys/his/ins/privilege/dept/menu", {
    data: data,
  });
};

// 科室分页列表查询  /pubDept/query/page/list
export const pubDeptQueryPageList = (data) => {
  return http.request("post", "/sys/his/pubDept/query/page/list", {
    data: data,
  });
};
