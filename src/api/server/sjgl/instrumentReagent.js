import { http } from "@/api/index";

// 获取仪器列表供试剂关联页面的左侧仪器表使用。
export const getInstrumentList = (data) => http.request("post", "/pubInstrument/list", { data });

// 查询仪器已关联的试剂分页。
export const getInstrumentProductPage = (data) => http.request("post", "/reagentInstrumentRelProduct/query/page", { data });

// 查询仪器尚未关联的商品分页。
export const getAvailableProductPage = (data) => http.request("post", "/reagentInstrumentRelProduct/product/page", { data });

// 批量新增仪器与商品的关联。
export const saveInstrumentProducts = (data) => http.request("post", "/reagentInstrumentRelProduct/save", { data });

// 按关联记录ID移除仪器试剂。
export const removeInstrumentProducts = (data) => http.request("post", "/reagentInstrumentRelProduct/remove/ids", { data });

// 项目视角查询已关联试剂及项目详情。
export const getItemProductDetail = (data) => http.request("post", "/reagentInstrumentRelItemProduct/product/detail", { data });

// 项目视角查询可添加的试剂。
export const getItemProductOptions = (data) => http.request("post", "/reagentInstrumentRelItemProduct/product/option/list", { data });

// 单个项目关联试剂，支持传入单次用量。
export const saveItemProduct = (data) => http.request("post", "/reagentInstrumentRelItemProduct/product/save", { data });

// 试剂视角查询已关联项目及商品详情。
export const getProductItemDetail = (data) => http.request("post", "/reagentInstrumentRelItemProduct/item/detail", { data });

// 试剂视角查询可添加的项目。
export const getProductItemOptions = (data) => http.request("post", "/reagentInstrumentRelItemProduct/item/option/list", { data });

// 单个试剂关联项目。
export const saveProductItem = (data) => http.request("post", "/reagentInstrumentRelItemProduct/item/save", { data });

// 两个查看方向均按关联记录ID删除。
export const removeItemProducts = (data) => http.request("post", "/reagentInstrumentRelItemProduct/remove/ids", { data });

// 编辑关联草稿需要完整商品集合，按接口总数逐页读取，避免只保存第一页。
export const getAllInstrumentProducts = async (instrumentId, available = false) => {
  const rows = [];
  let pageNum = 1;
  let total = 0;
  do {
    const res = await (available ? getAvailableProductPage : getInstrumentProductPage)({ instrumentId, pageNum, pageSize: 100 });
    rows.push(...res.data.records);
    total = res.data.total;
    pageNum += 1;
  } while (rows.length < total);
  return rows;
};
