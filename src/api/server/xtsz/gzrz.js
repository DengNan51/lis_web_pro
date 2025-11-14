/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-17 11:23:13
 * @LastEditors: yingjb bnaohaore@163.com
 * @LastEditTime: 2024-05-20 10:08:24
 * @FilePath: \hisDom\src\api\api.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// 规则日志
import { http } from "@/api/index";

import { loadingFn } from "@/api/api.js";


// 操作类型下拉框 /web/rule-log/constants
export const getInsruleLog = (data) => {
    return http.request("get", "/main/web/rule-log/constants", {
        params: data,
    });
};
//查询table /web/rule-log
export const getInsruleLogPageQuery = (data) => {
    return http.request("get", "/main/web/rule-log", {
        params: data,
    });
};
//查询规则日志详情 /web/rule-log/info/{ruleId}
export const getInsruleLogPageQueryList = (data) => {
    return http.request("get", "/main/web/rule-log/info/{ruleId}", {
        params: data,
    });
};

// 获取文件任务常量 /main/web/file-tasks/constants
export const getFileTasks = (data) => {
    return http.request("get", "/main/web/file-tasks/constants", {
        params: data,
    });
};

// 查询文件列表 /main/web/file-tasks
export const getFileTasksData = (data) => {
    return http.request("get", "/main/web/file-tasks", {
        params: data,
    });
};

// 查询错误日志列表 /main/web/file-logs
export const getFileLogs = (data) => {
    return http.request("get", "/main/web/file-logs", {
        params: data,
    });
};

// 下载文件 /main/web/file-tasks/download
export const getDownloadFile = (data) => {
    return http.request("get", `/main/web/file-tasks/download/${data.taskId}`, {
        // params: data,
        responseType: "blob",
        fileName:'文件下载',
        fileExt:'xlsx'
    });
};