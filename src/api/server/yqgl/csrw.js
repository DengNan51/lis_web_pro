import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL = 'http://10.0.0.203:8180'

// 测试任务执行记录
export const testExecutionPage = (data = {}) => {
  return loadingFn(
    http.request("get", "/main/test/execution/page", {
      params: data,
      // baseURL
    })
  );
};
// 查询任务结果
export const testResultPage = (data = {}) => {
  return loadingFn(
    http.request("get", "/main/test/result/page", {
      params: data,
      // baseURL
    })
  );
};


// 导入json数据
export const testImportJson = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/test/import/json", {
      data,
      // baseURL
    })
  );
};


// 上传数据查询
export const testData = (data = {}) => {
  return loadingFn(
    http.request("get", "/main/test/data", {
      params: data,
      // baseURL
    })
  );
};
// 上传数据删除
export const testDelete = (data = {}) => {
  return loadingFn(
    http.request("delete", "/main/test/delete", {
      data,
      // baseURL
    })
  );
};



// 导入excel数据
export const testImportExcel = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/test/import/excel", {
      data,
      // baseURL,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
  );
};
// 导出excel模板
export const testExportExcel = (data = {}, fileName) => {
  return loadingFn(
    http.request("get", "/main/test/export/excel", {
      params: data,
      responseType: 'blob',
      fileName,
      fileExt: 'xlsx',
      // baseURL
    })
  );
};
// 保存excel数据
export const testSaveExcel = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/test/save/excel", {
      data,
      // baseURL
    })
  );
};


// 执行测试任务
export const testExecute = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/test/execute", {
      data,
      // baseURL
    })
  );
};


// 查询患者信息
export const testQueryPatient = (data = {}) => {
  return loadingFn(
    http.request("get", "/main/test/query/patient", {
      params: data,
      // baseURL
    })
  );
};