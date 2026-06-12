const toTime = (value) => {
  if (!value) return Number.NaN;
  return new Date(value).getTime();
};

const padDatePart = (value) => String(value).padStart(2, "0");

const formatDate = (date) =>
  `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`;

export const createCurrentMonthDateRange = (baseDate = new Date()) => {
  const startDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);

  return [formatDate(startDate), formatDate(baseDate)];
};

const isInDateRange = (value, dateRange = []) => {
  const [startDate, endDate] = dateRange || [];
  if (!startDate && !endDate) return true;

  const time = toTime(value);
  const startTime = startDate ? toTime(`${startDate} 00:00:00`) : Number.NEGATIVE_INFINITY;
  const endTime = endDate ? toTime(`${endDate} 23:59:59`) : Number.POSITIVE_INFINITY;

  return time >= startTime && time <= endTime;
};

const normalizeAll = (value) => !value || value === "全部";

const matchesValue = (rowValue, queryValue) => normalizeAll(queryValue) || rowValue === queryValue;

const filterTurnaroundRows = (query = {}) => {
  const { date, rangeDate, statisticType, specialtyType, groupName, projectName, visitType } = query;
  const selectedDate = date || rangeDate;

  return turnaroundReportRows.filter(
    (row) =>
      isInDateRange(row.statDate, selectedDate) &&
      matchesValue(row.statisticType, statisticType) &&
      matchesValue(row.specialtyType, specialtyType) &&
      matchesValue(row.groupName, groupName) &&
      matchesValue(row.projectName, projectName) &&
      matchesValue(row.visitType, visitType)
  );
};

const getPagination = (query = {}) => {
  const pageNum = Number(query.pageNum || query.currentPage || query.pageIndex || 1);
  const pageSize = Number(query.pageSize || 0);

  if (!pageSize || pageSize < 1) {
    return null;
  }

  return {
    pageNum: Math.max(pageNum, 1),
    pageSize
  };
};

const paginateRows = (records, query = {}) => {
  const pagination = getPagination(query);

  if (!pagination) {
    return records;
  }

  const startIndex = (pagination.pageNum - 1) * pagination.pageSize;

  return records.slice(startIndex, startIndex + pagination.pageSize);
};

export const statisticTypeOptions = [
  { label: "专业", value: "专业" },
  { label: "小组", value: "小组" },
  { label: "项目", value: "项目" }
];

export const specialtyTypeOptions = [
  { label: "全部", value: "全部" },
  { label: "生化", value: "生化" },
  { label: "免疫", value: "免疫" },
  { label: "临检", value: "临检" }
];

export const groupOptions = [
  { label: "全部", value: "全部" },
  { label: "小组1", value: "小组1" },
  { label: "小组2", value: "小组2" },
  { label: "急诊组", value: "急诊组" }
];

export const projectOptions = [
  { label: "全部", value: "全部" },
  { label: "肝功能", value: "肝功能" },
  { label: "肾功能", value: "肾功能" },
  { label: "电解质", value: "电解质" },
  { label: "C反应蛋白", value: "C反应蛋白" }
];

export const visitTypeOptions = [
  { label: "全部", value: "全部" },
  { label: "门诊", value: "门诊" },
  { label: "住院", value: "住院" },
  { label: "急诊", value: "急诊" }
];

export const dimensionOptions = [
  { label: "日", value: "day" },
  { label: "周", value: "week" },
  { label: "月", value: "month" }
];

const currentMonthProjectNames = ["肝功能", "肾功能", "电解质", "C反应蛋白"];

const createCurrentMonthTurnaroundRows = () =>
  Array.from({ length: 100 }, (_, index) => {
    const day = (index % 10) + 1;
    const projectName = currentMonthProjectNames[index % currentMonthProjectNames.length];
    const sampleTotal = 12 + (index % 9);
    const timeoutCount = index % 5 === 0 ? 2 : index % 3 === 0 ? 1 : 0;
    const qualifiedCount = Math.max(sampleTotal - timeoutCount - (index % 4), 0);
    const preMedian = 6 + (index % 6);
    const labMedian = 9 + (index % 7);

    return {
      id: `turnaround-current-${String(index + 1).padStart(3, "0")}`,
      statDate: `2026-06-${padDatePart(day)}`,
      statisticType: "专业",
      specialtyType: "生化",
      groupName: "小组1",
      visitType: "门诊",
      projectName,
      sampleTotal,
      qualifiedCount,
      timeoutCount,
      weightedTat: 6 + (index % 5),
      preMedian,
      preP90: preMedian + 8 + (index % 4),
      labMedian,
      labP90: labMedian + 12 + (index % 5),
      totalMedian: preMedian + labMedian,
      totalP90: preMedian + labMedian + 16 + (index % 6)
    };
  });

export const turnaroundReportRows = [
  ...createCurrentMonthTurnaroundRows(),
  {
    id: "turnaround-1",
    statDate: "2022-10-24",
    statisticType: "专业",
    specialtyType: "生化",
    groupName: "小组1",
    visitType: "门诊",
    projectName: "肝功能",
    sampleTotal: 18,
    qualifiedCount: 7,
    timeoutCount: 1,
    weightedTat: 7,
    preMedian: 8,
    preP90: 16,
    labMedian: 11,
    labP90: 24,
    totalMedian: 19,
    totalP90: 35
  },
  {
    id: "turnaround-2",
    statDate: "2022-10-26",
    statisticType: "专业",
    specialtyType: "生化",
    groupName: "小组1",
    visitType: "门诊",
    projectName: "肾功能",
    sampleTotal: 16,
    qualifiedCount: 6,
    timeoutCount: 1,
    weightedTat: 6,
    preMedian: 7,
    preP90: 15,
    labMedian: 10,
    labP90: 22,
    totalMedian: 18,
    totalP90: 33
  },
  {
    id: "turnaround-3",
    statDate: "2022-11-02",
    statisticType: "专业",
    specialtyType: "生化",
    groupName: "小组1",
    visitType: "门诊",
    projectName: "电解质",
    sampleTotal: 16,
    qualifiedCount: 7,
    timeoutCount: 1,
    weightedTat: 8,
    preMedian: 9,
    preP90: 19,
    labMedian: 12,
    labP90: 26,
    totalMedian: 21,
    totalP90: 38
  },
  {
    id: "turnaround-4",
    statDate: "2022-10-28",
    statisticType: "专业",
    specialtyType: "免疫",
    groupName: "小组2",
    visitType: "住院",
    projectName: "C反应蛋白",
    sampleTotal: 22,
    qualifiedCount: 18,
    timeoutCount: 2,
    weightedTat: 9,
    preMedian: 10,
    preP90: 21,
    labMedian: 13,
    labP90: 30,
    totalMedian: 24,
    totalP90: 43
  },
  {
    id: "turnaround-5",
    statDate: "2022-11-08",
    statisticType: "小组",
    specialtyType: "临检",
    groupName: "急诊组",
    visitType: "急诊",
    projectName: "血常规",
    sampleTotal: 30,
    qualifiedCount: 27,
    timeoutCount: 2,
    weightedTat: 5,
    preMedian: 5,
    preP90: 12,
    labMedian: 8,
    labP90: 18,
    totalMedian: 14,
    totalP90: 28
  }
];

const trendBuckets = {
  day: {
    unit: "分钟(min)",
    xAxisData: ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06"],
    series: [
      {
        name: "中位数TAT",
        data: [
          { label: "2026-01", value: 28 },
          { label: "2026-02", value: 34 },
          { label: "2026-03", value: 20 },
          { label: "2026-04", value: 17 },
          { label: "2026-05", value: 31 },
          { label: "2026-06", value: 24 }
        ]
      }
    ]
  },
  week: {
    unit: "分钟(min)",
    xAxisData: ["第1周", "第2周", "第3周", "第4周", "第5周", "第6周"],
    series: [
      {
        name: "中位数TAT",
        data: [
          { label: "第1周", value: 26 },
          { label: "第2周", value: 29 },
          { label: "第3周", value: 22 },
          { label: "第4周", value: 19 },
          { label: "第5周", value: 27 },
          { label: "第6周", value: 21 }
        ]
      }
    ]
  },
  month: {
    unit: "分钟(min)",
    xAxisData: ["1月", "2月", "3月", "4月", "5月", "6月"],
    series: [
      {
        name: "中位数TAT",
        data: [
          { label: "1月", value: 30 },
          { label: "2月", value: 32 },
          { label: "3月", value: 25 },
          { label: "4月", value: 21 },
          { label: "5月", value: 28 },
          { label: "6月", value: 23 }
        ]
      }
    ]
  }
};

export const queryTurnaroundReport = (query = {}) => {
  const records = filterTurnaroundRows(query);

  return {
    code: 200,
    data: {
      records: paginateRows(records, query),
      total: records.length
    }
  };
};

export const queryTurnaroundOverview = (query = {}) => {
  const records = filterTurnaroundRows(query);
  const sampleTotal = records.reduce((sum, row) => sum + row.sampleTotal, 0);
  const qualifiedCount = records.reduce((sum, row) => sum + row.qualifiedCount, 0);
  const timeoutCount = records.reduce((sum, row) => sum + row.timeoutCount, 0);
  const weightedTat = sampleTotal
    ? Math.round(records.reduce((sum, row) => sum + row.weightedTat * row.sampleTotal, 0) / sampleTotal)
    : 0;

  return {
    code: 200,
    data: {
      cards: [
        { key: "sampleTotal", label: "总标本数量", value: sampleTotal },
        { key: "qualifiedRate", label: "达标率", value: sampleTotal ? Math.round((qualifiedCount / sampleTotal) * 100) : 0 },
        { key: "weightedTat", label: "加权平均TAT", value: weightedTat },
        { key: "timeoutCount", label: "超时标本", value: timeoutCount }
      ]
    }
  };
};

export const queryTurnaroundTrend = (query = {}) => {
  const dimension = query.dimension || "day";
  const bucket = trendBuckets[dimension] || trendBuckets.day;

  return {
    code: 200,
    data: bucket
  };
};
