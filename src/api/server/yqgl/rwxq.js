import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL = 'http://10.0.0.203:8180'

// 查询任务详情结果-实时任务
export const testJobePage = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/task/real/job/page", {
      data
      // params: data,
      // baseURL
    })
  );
};
// 查询任务详情-实时任务
export const testresultJobeDatail = (data = {}) => {
  return loadingFn(
    http.request("get", "/main/task/real/job/detail", {
      params: data,
      // baseURL
    })
  );
};

// 查询任务详情-测试任务
export const testJobeDatail = (data = {}) => {
  return loadingFn(
    http.request("get", "/main/test/job/detail", {
      params: data,
      // baseURL
    })
  );
};
// 根据就诊id查询疑点详情-疑点信息（分页查询）-测试任务
export const testPageDoubtPointDetail = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/test/pageDoubtPointDetail", {
      data,
      // baseURL
    })
  );
};
// 根据就诊id查询疑点详情-疑点信息（分页查询）-实时任务
export const testBeforePageDoubtPointDetail = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/audit/before/pageDoubtPointDetail", {
      data,
      // baseURL
    })
  );
};

// 触发用户下拉框
export const getSelectUserList = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/task/real/job/selectUserList", {
      data,
      // baseURL
    })
  );
};

// // 查询疑点信息
// export const testJobeAuditPage = (data = {}) => {
//   return loadingFn(
//     http.request("get", "/main/test/job/audit/page", {
//       params: data,
//       // baseURL
//     })
//   );
// };

// 触发用户 post  /main/task/real/job/selectUserList
export const testJobeSelectUserList = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/task/real/job/selectUserList", {
      data,
      // baseURL
    })
  )
}

// 人工审核
export const getManualtAudit = (data = {}) => {
  return loadingFn(
    http.request("get", "/main/task/real/job/manual/audit", {
      params: data,
      // baseURL
    })
  );
};