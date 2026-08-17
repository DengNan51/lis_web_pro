import { http } from "@/api/index";

// 分页查询血袋回收与销毁列表。
export const getBloodRecyclePage = (data) => {
  return http.request("post", "/blood/recycle/page", { data });
};

// 批量回收已发血血袋。
export const recycleBloodBags = (data) => {
  return http.request("post", "/blood/recycle/recycle", { data });
};

// 批量销毁已回收血袋。
export const destroyBloodBags = (data) => {
  return http.request("post", "/blood/recycle/destroy", { data });
};
