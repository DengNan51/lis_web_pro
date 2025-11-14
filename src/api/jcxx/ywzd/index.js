// 基础信息-业务字典
import { http } from "@/api/index";

//根据查询条件获取字典列表（前端调用）
export const queryBaseDictionary = (data) => {
    return http.request("post", "/main/web/baseDictionary/listByCondition", {
        data: data,
        // baseURL:'http://192.168.1.79:8180'
    });
};
//业务字典页面-新增（前端调用）
export const addCode = (data) => {
    return http.request("post", "/main/web/baseDictionary/addCode", {
        data: data,
    });
};
//业务字典页面-修改（前端调用）
export const updtCode = (data) => {
    return http.request("post", "/main/web/baseDictionary/updtCode", {
        data: data,
    });
};
//业务字典页面-删除（前端调用）
export const delCode = (data) => {
    return http.request("post", "/main/web/baseDictionary/delCode", {
        data: data,
    });
};
//根据查询条件获取字典值列表（前端调用）
export const queryListValByCondition = (data) => {
    return http.request("post", "/main/web/baseDictionary/listValByCondition", {
        data: data,
    });
};

//字典配置页面-新增（前端调用）
export const addValCode = (data) => {
    return http.request("post", "/main/web/baseDictionary/addValCode", {
        data: data,
    });
};
//字典配置页面-修改（前端调用）
export const updtValCode = (data) => {
    return http.request("post", "/main/web/baseDictionary/updtValCode", {
        data: data,
    });
};
//字典配置页面-删除（前端调用）
export const delValCode = (data) => {
    return http.request("post", "/main/web/baseDictionary/delValCode", {
        data: data,
    });
};


// 获取字典
export const dictList = (data) => {
    return http.request("get", "/main/dict/list", {
        params: data,
    });
};

