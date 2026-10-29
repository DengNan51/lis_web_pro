import { http } from "@/api/index";
const root = "/reagent/requisition";
export const createRequisition = data => http.request("post", `${root}/create`, { data });
export const reviewRequisition = data => http.request("post", `${root}/review`, { data });
export const issueRequisition = id => http.request("post", `${root}/issue/${id}`);
const normalize = row => ({ ...row, statusCode: row.status, status: ({1:"待审批",2:"审批通过",3:"已驳回",4:"已出库"})[row.status], group: row.profession, createdAt: row.createTime });
export const getRequisitionDetail = async id => {
  const res = await http.request("get", `${root}/${id}`);
  return { ...res, data: normalize(res.data) };
};
export const getRequisitionPage = async data => {
  const res = await http.request("post", `${root}/page`, { data });
  return { ...res, data: { ...res.data, records: res.data.records.map(normalize) } };
};
export const getAvailableStock = keyword => http.request("post", "/reagent/stock/available", { data: { keyword } });
export const queryParams = (params, query) => ({ ...params, keyword: query.keyword, profession: query.group || null, instrumentId: query.instrument || null, startDate: query.date?.[0], endDate: query.date?.[1] });

/** 商品出库顶部统计，金额缺失时保持为空。 */
export const getOutboundSummary = () => http.request("get", `${root}/summary`);
/** 出库流水按商品批次明细分页。 */
export const getOutboundPage = async data => {
  const res = await http.request("post", `${root}/outbound/page`, { data });
  return { ...res, data: { ...res.data, records: res.data.records.map(row => ({ ...normalize(row), createdAt: row.outboundTime, quantity: `${row.quantity}${row.packageUnit || ""}` })) } };
};
/** 审批通过当前筛选范围内的全部待审批单据。 */
export const reviewAllRequisitions = data => http.request("post", `${root}/reviewAll`, { data });
/** 组合套餐来自 LIS 项目字典，项目类型沿用现有组合项目查询枚举。 */
export const getCombinationPackages = keyword => http.request("post", "/pubItem/query/page", { data: { itemType: "3", status: 1, keyword, pageNum: 1, pageSize: 100 } });
/** 完整读取套餐关联项目，避免只展示第一页；嵌套组合由调用方继续展开。 */
export const getCombinationItems = async itemId => {
  const rows = [];
  let total = 0;
  do {
    const res = await http.request("post", "/pubItemRelComb/query/page", { data: { itemId, pageNum: Math.floor(rows.length / 100) + 1, pageSize: 100 } });
    const records = res.data.records || [];
    total = Number(res.data.total || 0);
    rows.push(...records);
    if (!records.length && rows.length < total) throw new Error("套餐项目数据不完整，请刷新后重试");
  } while (rows.length < total);
  return rows;
};
