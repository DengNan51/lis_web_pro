
import { http } from "./index";
import qs from "qs";

// 下载模版 (该模板是通用接口，根据不同参数，对应不同业务场景
export const downloadTemplate = (data, fileName) => {
  return http.request(
    'get',
    `/basic/baseTemplate/downloadTemplate?${qs.stringify(data)}`,
    {
      responseType: 'blob',
      fileExt: 'xlsx',
      fileName
    }
  )
}

// 导入模版 (该模板是通用接口，根据不同参数，对应不同业务场景
export const importTemplate = (data) => {
  return http.request(
    'post',
    `/basic/baseTemplate/importTemplate`,
    {
      data,
      headers: {
        'Content-Type': 'multipart/form-data'
      },
    }
  )
}

// 通用查询字典项 下拉
export const getDictValOption = (data) => {
  return http.request(
    'get',
    `/basic/baseDict/getDictValOption?${qs.stringify(data)}`,
  )
}

export const getPatientCostItemOption = (data) => {
  return http.request(
    'get',
    `/basic/baseSurgeryName/getOption?${qs.stringify(data)}`,
  )
}

// 通用查询字典项 下拉---多个
export const getDictValOptions = (data) => {
  return http.request(
    'post',
    `/basic/baseDict/getDictValOptions`,
    {
      data
    }
  )
}

// 获取bi授权码
export function getBiAuth() {
  return http.request('post', '/esb/print/authBI');
}