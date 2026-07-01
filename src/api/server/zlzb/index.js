import { http } from "@/api/index";

// 查询小组和仪器的树形结构
export const getTeamTreeApi = (data) => {
    return http.request("get", "/iqc/config/query/testGroup/instrument/tree");
};

// 查询仪器关联的项目
export const getRithgListApi = (data) => {
    return http.request("post", "/iqc/config/query/instrument/items", { data });
};



// 室内质控项目开展率-配置-保存
export const snzkxmkzl_save = (data) => {
    return http.request("post", "/iqc/config/act/save", { data });
}

// 室内质控项目开展率-左侧列表
export const snzkxmkzl_left_list = (data) => {
    return http.request("post", "/iqc/config/act/query/page", { data });
}



// 检验项目替代评价方法使用率-配置-保存
export const jyxmtdpjffsyl_save = (data) => {
    return http.request("post", "/iqc/config/alt/save", { data });
}

// 检验项目替代评价方法使用率-配置-左侧列表
export const jyxmtdpjffsyl_left_list = (data) => {
    return http.request("post", "/iqc/config/alt/query/page", { data });
}



// 室间质评项目参加率-配置-报存
export const sjzpxmcjl_save = (data) => {
    return http.request("post", "/iqc/config/part/save", { data });
}

// 室间质评项目参加率-配置-左侧
export const sjzpxmcjl_left_list = (data) => {
    return http.request("post", "/iqc/config/part/query/page", { data });
}


// 室间质评项目合格率-配置-报存
export const sjzpxmhgl_save = (data) => {
    return http.request("post", "/iqc/config/qua/save", { data });
}

// 室间质评项目合格率-配置-左侧
export const sjzpxmhgl_left_list = (data) => {
    return http.request("post", "/iqc/config/qua/query/page", { data });
}


// 危急值通报即时率-配置-分页查询
export const wjztbjsl_list = (data) => {
    return http.request("post", "/iqc/config/cri/query/page", { data });
}

// 危急值通报即时率-配置-报存
export const wjztbjsl_save = (data) => {
    return http.request("post", "/iqc/config/cri/save", { data });
}