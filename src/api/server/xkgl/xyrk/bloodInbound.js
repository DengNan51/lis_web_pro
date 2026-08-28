import { http } from "@/api/index";

// 未入库分页列表。
export const getBloodInboundPendingPage = (data) => {
  return http.request("post", "/blood/inbound/pending/page", { data });
};

// 已入库分页列表。
export const getBloodInboundConfirmedPage = (data) => {
  return http.request("post", "/blood/inbound/confirmed/page", { data });
};

// 根据献血码查询库存血袋详情。
export const getBloodInboundDetailByCode = (donationCode) => {
  return http.request("get", `/blood/inbound/detail/code/${donationCode}`);
};

// 入库登记。
export const saveBloodInbound = (data) => {
  return http.request("post", "/blood/inbound/save", { data });
};

// 批量确认入库。
export const confirmBloodInbound = (data) => {
  return http.request("post", "/blood/inbound/confirm", { data });
};

// 批量删除未入库数据。
export const removeBloodInbound = (data) => {
  return http.request("post", "/blood/inbound/remove", { data });
};

// 导入血液入库数据。
export const importBloodInbound = (data) => {
  return http.request(
    "post",
    "/blood/inbound/import/excel",
    { data },
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );
};

// 下载血液入库导入模板。
export const downloadBloodInboundTemplate = (data = {}, fileName) => {
  return http.request("get", "/blood/inbound/import/template", {
    params: data,
    responseType: "blob",
    fileName,
    fileExt: "xlsx"
  });
};

// 导出已入库数据。
export const exportBloodInboundConfirmed = (data) => {
  return http.request("post", "/blood/inbound/confirmed/export", {
    data,
    responseType: "blob",
    fileName: "已入库血液数据",
    fileExt: "xlsx"
  });
};

// 获取按成分码分组的规格列表。
export const getBloodProductSpecGroups = () => {
  return http.request("get", "/blood/productSpec/groups");
};
