import { http } from "@/api/index";

// (微生物)TAT时效分析时间节点
export const micro_tat_monitor_time_node_api = (data) => {
  return http.request("post", "/statistics/microTatMonitor/timeNode", {
    data
  });
};

// (微生物)TAT明细分析
export const micro_tat_monitor_detail_api = (data) => {
  return http.request("post", "/statistics/microTatMonitor/detail", {
    data
  });
};

const toTime = (value) => new Date(String(value).replace(/-/g, "/")).getTime();

// 判断日期是否落在筛选区间内
const isInDateRange = (value, dateRange = []) => {
  const [startDate, endDate] = dateRange || [];
  if (!startDate && !endDate) return true;

  const time = toTime(value);
  const startTime = startDate ? toTime(`${startDate} 00:00:00`) : Number.NEGATIVE_INFINITY;
  const endTime = endDate ? toTime(`${endDate} 23:59:59`) : Number.POSITIVE_INFINITY;

  return time >= startTime && time <= endTime;
};

// 关键字匹配
const containsKeyword = (row, keyword) => {
  if (!keyword) return true;
  const normalizedKeyword = String(keyword).trim().toLowerCase();
  const fields = [row.barCode, row.patientId, row.patientName, row.sampleNo, row.projectName];

  return fields.some((field) => String(field || "").toLowerCase().includes(normalizedKeyword));
};

// 分页裁切
const paginate = (records, pageNum = 1, pageSize = 20) => {
  const safePageNum = Number(pageNum) > 0 ? Number(pageNum) : 1;
  const safePageSize = Number(pageSize) > 0 ? Number(pageSize) : 20;
  const start = (safePageNum - 1) * safePageSize;

  return records.slice(start, start + safePageSize);
};

export const tatPeriodOptions = [
  { label: "开单时间-送检时间", value: "order-submit" },
  { label: "送检时间-签收时间", value: "submit-sign" },
  { label: "签收时间-报告时间", value: "sign-report" }
];

export const statisticTypeOptions = [
  { label: "小组", value: "group" },
  { label: "科室", value: "dept" },
  { label: "项目", value: "project" }
];

export const urgentOptions = [
  { label: "否", value: "no" },
  { label: "是", value: "yes" }
];

export const projectOptions = [
  { label: "全部", value: "" },
  { label: "血常规", value: "血常规" },
  { label: "C反应蛋白", value: "C反应蛋白" },
  { label: "降钙素原", value: "降钙素原" },
  { label: "肝功能", value: "肝功能" }
];

export const deptOptions = [
  { label: "全部", value: "" },
  { label: "急诊科", value: "急诊科" },
  { label: "ICU", value: "ICU" },
  { label: "呼吸内科", value: "呼吸内科" },
  { label: "儿科", value: "儿科" }
];

export const sampleTypeOptions = [
  { label: "全部", value: "" },
  { label: "全血", value: "全血" },
  { label: "血清", value: "血清" },
  { label: "血浆", value: "血浆" }
];

export const testGroupOptions = [
  { label: "全部", value: "" },
  { label: "临检组", value: "临检组" },
  { label: "生化组", value: "生化组" },
  { label: "免疫组", value: "免疫组" }
];

export const tatSummaryMockRows = [
  {
    id: "summary-1",
    statisticType: "临检组",
    statisticCode: "group",
    statTime: "2022-10-24 08:30:00",
    testGroupName: "临检组",
    sampleTypeName: "全血",
    deptName: "急诊科",
    projectName: "血常规",
    periodType: "orderTime-submitTime",
    urgentFlag: true,
    within30: 42,
    range31To90: 18,
    range91To180: 5,
    totalCount: 65,
    avgTime: "38分钟",
    maxTime: "152分钟",
    minTime: "8分钟"
  },
  {
    id: "summary-2",
    statisticType: "生化组",
    statisticCode: "group",
    statTime: "2022-10-25 09:16:00",
    testGroupName: "生化组",
    sampleTypeName: "血清",
    deptName: "呼吸内科",
    projectName: "肝功能",
    periodType: "submitTime-signTime",
    urgentFlag: false,
    within30: 31,
    range31To90: 44,
    range91To180: 9,
    totalCount: 84,
    avgTime: "64分钟",
    maxTime: "178分钟",
    minTime: "16分钟"
  },
  {
    id: "summary-3",
    statisticType: "急诊科",
    statisticCode: "dept",
    statTime: "2022-10-24 10:08:00",
    testGroupName: "临检组",
    sampleTypeName: "全血",
    deptName: "急诊科",
    projectName: "血常规",
    periodType: "orderTime-submitTime",
    urgentFlag: true,
    within30: 36,
    range31To90: 11,
    range91To180: 3,
    totalCount: 50,
    avgTime: "33分钟",
    maxTime: "128分钟",
    minTime: "6分钟"
  },
  {
    id: "summary-4",
    statisticType: "ICU",
    statisticCode: "dept",
    statTime: "2022-10-26 11:21:00",
    testGroupName: "免疫组",
    sampleTypeName: "血清",
    deptName: "ICU",
    projectName: "降钙素原",
    periodType: "signTime-reportTime",
    urgentFlag: true,
    within30: 18,
    range31To90: 21,
    range91To180: 8,
    totalCount: 47,
    avgTime: "71分钟",
    maxTime: "165分钟",
    minTime: "19分钟"
  },
  {
    id: "summary-5",
    statisticType: "血常规",
    statisticCode: "project",
    statTime: "2022-10-27 14:35:00",
    testGroupName: "临检组",
    sampleTypeName: "全血",
    deptName: "儿科",
    projectName: "血常规",
    periodType: "orderTime-submitTime",
    urgentFlag: false,
    within30: 58,
    range31To90: 27,
    range91To180: 4,
    totalCount: 89,
    avgTime: "41分钟",
    maxTime: "142分钟",
    minTime: "7分钟"
  },
  {
    id: "summary-6",
    statisticType: "C反应蛋白",
    statisticCode: "project",
    statTime: "2022-10-28 15:42:00",
    testGroupName: "免疫组",
    sampleTypeName: "血清",
    deptName: "ICU",
    projectName: "C反应蛋白",
    periodType: "submitTime-signTime",
    urgentFlag: false,
    within30: 22,
    range31To90: 36,
    range91To180: 6,
    totalCount: 64,
    avgTime: "59分钟",
    maxTime: "171分钟",
    minTime: "14分钟"
  }
];

export const tatDetailMockRows = [
  {
    id: "detail-1",
    barCode: "TAT202606100001",
    patientId: "MZ202606001",
    patientName: "张明",
    patientSexName: "男",
    age: "46岁",
    deptName: "急诊科",
    sampleType: "全血",
    sampleNo: "A001",
    testGroupName: "临检组",
    projectName: "血常规",
    startTime: "2022-10-24 08:12:00",
    endTime: "2022-10-24 08:38:00",
    timeDiff: "26分钟",
    timeoutFlag: false,
    urgentFlag: true
  },
  {
    id: "detail-2",
    barCode: "TAT202606100002",
    patientId: "ZY202606018",
    patientName: "李华",
    patientSexName: "女",
    age: "63岁",
    deptName: "ICU",
    sampleType: "血清",
    sampleNo: "B018",
    testGroupName: "免疫组",
    projectName: "降钙素原",
    startTime: "2022-10-24 08:25:00",
    endTime: "2022-10-24 10:08:00",
    timeDiff: "103分钟",
    timeoutFlag: true,
    urgentFlag: true
  },
  {
    id: "detail-3",
    barCode: "TAT202606100003",
    patientId: "MZ202606027",
    patientName: "王强",
    patientSexName: "男",
    age: "52岁",
    deptName: "呼吸内科",
    sampleType: "血清",
    sampleNo: "C027",
    testGroupName: "生化组",
    projectName: "肝功能",
    startTime: "2022-10-25 09:05:00",
    endTime: "2022-10-25 10:02:00",
    timeDiff: "57分钟",
    timeoutFlag: false,
    urgentFlag: false
  },
  {
    id: "detail-4",
    barCode: "TAT202606100004",
    patientId: "ZY202606041",
    patientName: "赵敏",
    patientSexName: "女",
    age: "7岁",
    deptName: "儿科",
    sampleType: "全血",
    sampleNo: "D041",
    testGroupName: "临检组",
    projectName: "血常规",
    startTime: "2022-10-25 09:40:00",
    endTime: "2022-10-25 10:26:00",
    timeDiff: "46分钟",
    timeoutFlag: false,
    urgentFlag: false
  },
  {
    id: "detail-5",
    barCode: "TAT202606100005",
    patientId: "MZ202606055",
    patientName: "陈晨",
    patientSexName: "女",
    age: "35岁",
    deptName: "急诊科",
    sampleType: "血清",
    sampleNo: "E055",
    testGroupName: "免疫组",
    projectName: "C反应蛋白",
    startTime: "2022-10-26 10:18:00",
    endTime: "2022-10-26 12:02:00",
    timeDiff: "104分钟",
    timeoutFlag: true,
    urgentFlag: true
  },
  {
    id: "detail-6",
    barCode: "TAT202606100006",
    patientId: "ZY202606063",
    patientName: "刘洋",
    patientSexName: "男",
    age: "28岁",
    deptName: "ICU",
    sampleType: "血浆",
    sampleNo: "F063",
    testGroupName: "生化组",
    projectName: "肝功能",
    startTime: "2022-10-27 11:10:00",
    endTime: "2022-10-27 12:28:00",
    timeDiff: "78分钟",
    timeoutFlag: true,
    urgentFlag: true
  },
  {
    id: "detail-7",
    barCode: "TAT202606100007",
    patientId: "MZ202606071",
    patientName: "周琳",
    patientSexName: "女",
    age: "41岁",
    deptName: "呼吸内科",
    sampleType: "血清",
    sampleNo: "G071",
    testGroupName: "免疫组",
    projectName: "C反应蛋白",
    startTime: "2022-10-28 13:16:00",
    endTime: "2022-10-28 13:58:00",
    timeDiff: "42分钟",
    timeoutFlag: false,
    urgentFlag: false
  },
  {
    id: "detail-8",
    barCode: "TAT202606100008",
    patientId: "ZY202606088",
    patientName: "孙磊",
    patientSexName: "男",
    age: "69岁",
    deptName: "ICU",
    sampleType: "全血",
    sampleNo: "H088",
    testGroupName: "临检组",
    projectName: "血常规",
    startTime: "2022-10-29 14:22:00",
    endTime: "2022-10-29 15:43:00",
    timeDiff: "81分钟",
    timeoutFlag: true,
    urgentFlag: true
  }
];

// 预留的 TAT 时效分析查询入口，后续直接替换为真实后端请求
export const tatSummaryApi = (query = {}) => {
  const { statisticType, tatPeriod, startField, endField, date, rangeDate, testGroupName, sampleTypeName, sampleType, deptName, projectName, urgentOnly } = query;
  const periodType = tatPeriod || (startField && endField ? `${startField}-${endField}` : "");
  const selectedDate = date || rangeDate;
  const records = tatSummaryMockRows.filter((row) => {
    if (statisticType && row.statisticCode != statisticType) return false;
    if (periodType && row.periodType != periodType) return false;
    if (!isInDateRange(row.statTime, selectedDate)) return false;
    if (testGroupName && row.testGroupName != testGroupName) return false;
    if ((sampleTypeName || sampleType) && row.sampleTypeName != (sampleTypeName || sampleType)) return false;
    if (deptName && row.deptName != deptName) return false;
    if (projectName && row.projectName != projectName) return false;
    if (urgentOnly == "yes" && !row.urgentFlag) return false;
    return true;
  });

  return Promise.resolve({
    code: 200,
    data: {
      records,
      total: records.length
    }
  });
};

// 预留的 TAT 明细查询入口，后续直接替换为真实后端请求
export const tatDetailApi = (query = {}) => {
  const { keyword, testGroupName, sampleType, deptName, projectName, startField, endField, date, rangeDate, urgentOnly, pageNum, currentPage, pageSize } = query;
  const selectedDate = date || rangeDate;
  const records = tatDetailMockRows
    .filter((row) => containsKeyword(row, keyword))
    .filter((row) => (testGroupName ? row.testGroupName == testGroupName : true))
    .filter((row) => (sampleType ? row.sampleType == sampleType : true))
    .filter((row) => (deptName ? row.deptName == deptName : true))
    .filter((row) => (projectName ? row.projectName == projectName : true))
    .filter((row) => isInDateRange(row.startTime, selectedDate) || isInDateRange(row.endTime, selectedDate))
    .filter((row) => (urgentOnly == "yes" ? row.urgentFlag : true))
    .map((row) => ({
      ...row,
      timeoutText: row.timeoutFlag ? "是" : "否"
    }));

  return Promise.resolve({
    code: 200,
    data: {
      records: paginate(records, pageNum || currentPage, pageSize),
      total: records.length
    }
  });
};
