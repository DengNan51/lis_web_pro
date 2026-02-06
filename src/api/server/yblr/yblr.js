import { http } from "@/api/index";

// 列表项目 get /sample-entry/items
export const yblr_getItems = (data) => {
  return http.request("get", "/sample-entry/items", {
    params: data
  });
};

// 查询专业组 get /sample-entry/specialty
export const yblr_getSpecialty = (data) => {
  return http.request("get", "/sample-entry/specialty", {
    params: data
  })
}

// 样板列表 get /sample-entry
export const yblr_getList = (data) => {
  return http.request("get", "/sample-entry", {
    params: data
  });
};

// 新增或者修改 post /sample-entry
export const yblr_save = (data) => {
  return http.request("post", "/sample-entry", {
    data
  });
}

// 详情 get /sample-entry/{id}
export const yblr_getDetail = (data) => {
  return http.request("get", `/sample-entry/${data.id}`);
};



