import { http } from "@/api/index";

/**
 * 试剂管理-批号性能验证
 *
 * 仪器取系统仪器设置（instrumentReagent.getInstrumentList），检验项目取仪器已关联的项目，
 * 更换试剂取商品字典（reagentBaseData.getEnabledProductList）。
 * 任务状态取 ReagentVerifyStatusEnum：1-进行中，2-通过，3-未通过，4-部分未通过。
 */

// 任务状态选项 [{ label, value }]，来自后端 ReagentVerifyStatusEnum
export const getVerifyStatusOptions = async () => {
  const res = await http.request("post", "/pub/dict/types", { data: ["ReagentVerifyStatusEnum"] });
  return (res.data?.ReagentVerifyStatusEnum || []).map((item) => ({ label: item.name, value: item.value }));
};

// 状态标签颜色：进行中、通过、未通过、部分未通过
export const VERIFY_STATUS_TAG = { 1: "warning", 2: "success", 3: "danger", 4: "danger" };

// 统计值展示：空值显示“-”，去掉多余的 0
export const formatVerifyNumber = (value) => (value === null || value === undefined || value === "" ? "-" : String(Number(value)));

// 首页统计：任务数量、标本总数、套餐数、参与比对项目数、仪器数
export const getVerifyHome = () => http.request("get", "/reagent/verify/home");

// 设备管理：仪器列表，附带各仪器套餐中参与比对的项目
export const getVerifyEquipmentList = () => http.request("get", "/reagent/verify/equipment/list");

// 比对项目套餐列表（含项目），参数 { instrumentId, keyword }
export const getVerifyPackageList = (data = {}) => http.request("post", "/reagent/verify/package/list", { data });

// 仪器已关联的检验项目（套餐可选项目）
export const getVerifyInstrumentItems = (instrumentId) => http.request("get", "/reagent/verify/package/instrumentItems", { params: { instrumentId } });

// 新增/编辑套餐，items: [{ itemId, compareFlag, tea }]
export const saveVerifyPackage = (data) => http.request("post", "/reagent/verify/package/saveOrUpdate", { data });

// 批量删除套餐
export const removeVerifyPackages = (ids) => http.request("post", "/reagent/verify/package/remove", { data: { ids } });

// 验证任务分页，参数 { pageNum, pageSize, keyword, status, instrumentId }
export const getVerifyTaskPage = (data) => http.request("post", "/reagent/verify/task/page", { data });

// 最近的验证任务（下拉选择）
export const getVerifyTaskOptions = (keyword) => http.request("get", "/reagent/verify/task/list", { params: { keyword } });

// 验证任务数量统计
export const getVerifyTaskStatistics = () => http.request("get", "/reagent/verify/task/statistics");

// 新建验证任务，返回任务ID
export const createVerifyTask = (data) => http.request("post", "/reagent/verify/task/save", { data });

// 批量删除验证任务（连同录入数据）
export const removeVerifyTasks = (ids) => http.request("post", "/reagent/verify/task/remove", { data: { ids } });

// 任务的录入数据：{ task, items, rows }
export const getVerifyTaskData = (taskId) => http.request("get", `/reagent/verify/task/${taskId}/data`);

// 保存录入数据（整表覆盖），rows: [{ testDate, sampleNo, barCode, reportId, values: [{ itemId, oldValue, newValue }] }]
export const saveVerifyTaskData = (data) => http.request("post", "/reagent/verify/task/data/save", { data });

// 历史数据查询，queryType: barcode | range
export const queryVerifyHistory = (data) => http.request("post", "/reagent/verify/task/history", { data });

// 统计分析
export const getVerifyAnalysis = (taskId) => http.request("get", `/reagent/verify/task/${taskId}/analysis`);
