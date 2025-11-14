// 基础信息-业务字典
import { http } from "@/api/index";

//知识列表
export const queryPage = (data) => {
    return http.request("post", "/knowledge/web/common-knowledge/page", {
        data: data,
    });
};

//知识列表-更新
export const saveOrUpdate = (data) => {
    return http.request("post", "/knowledge/web/common-knowledge", {
        data: data,
    });
};

//知识列表-删除
export const deleteData = (data) => {
    return http.request("post", "/knowledge/web/common-knowledge/delete", {
        data: data,
    });
};

//知识列表-导入
export const importData = (data) => {
    return http.request(
        "post",
        "/knowledge/web/common-knowledge/import",
        {data: data},
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
        );
};
//知识列表-导出
export const exportData = (data) => {
    return http.request("get", "/knowledge/web/common-knowledge/export", {
        data: data,
        responseType: "blob",
        fileName:'知识列表导出',
        fileExt:'xlsx',
    });
};

//知识明细列表
export const queryPageDetail = (data) => {
    return http.request("post", "/knowledge/web/common-knowledge-detail/page", {
        data: data,
    });
};

//知识明细列表-更新
export const saveOrUpdateDetail = (data) => {
    return http.request("post", "/knowledge/web/common-knowledge-detail", {
        data: data,
    });
};

//知识明细列表-删除
export const deleteDataDetail = (data) => {
    return http.request("post", "/knowledge/web/common-knowledge-detail/delete", {
        data: data,
    });
};

//知识明细列表-导出
export const exportDataDetail = (data) => {
    return http.request("get", "/knowledge/web/common-knowledge-detail/export", {
        params: data,
        responseType: "blob",
        fileName:'知识明细',
        fileExt:'xlsx',
    });
};
//知识明细列表-导入
export const importDataDetail = (data) => {
    return http.request(
        "post",
        "/knowledge/web/common-knowledge-detail/import",
        {data: data},
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );
};
//知识明细模板-导出
export const exportDetailTemplate = (data) => {
    return http.request("get", "/knowledge/web/common-knowledge-detail/template", {
        data: data,
        responseType: "blob",
        fileName:'知识明细模板',
        fileExt:'xlsx',
    });
};
//知识明细列表-全部删除
export const deleteDataAll = (data) => {
    return http.request("get", "/knowledge/web/common-knowledge-detail/deleteAll", {
        params: data,
    });
};

//获取任务进度
export const getTasksProgress = (data) => {
    return http.request("get", `/main/web/file-tasks/progress/${data.taskId}`, {
        // params: data,
    });
};

//根据任务Id获取任务
export const getTaskResult = (data) => {
    return http.request("get", `/main/web/file-tasks/${data.taskId}`, {
        // params: data,
    });
};
