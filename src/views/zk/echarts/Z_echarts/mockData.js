/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-04 15:07:30
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-03 10:19:26
 * @FilePath: \lis_web\src\views\zk\echarts\Z_echarts\mockData.js
 * @Description: Z值质控图 Mock 数据示例
 */

/**
 * Z值质控图（Z-Score Chart）示例数据
 *
 * 功能说明：
 * - Z值图用于显示标准化后的质控数据（通常在 -3SD ~ +3SD 范围内）
 * - 支持极限值截断（超出 limitUp/limitDown 的数据会被截断显示）
 * - 支持不正常点标记（status=0 显示红色×，不参与折线连接）
 * - 所有参考线（markLines）为实线
 * - X轴标签自动倾斜防止重叠
 *
 * 数据结构说明：
 * 1. limitUp/limitDown：极限值，位于 zChartData 顶层
 * 2. yAxisData：Y轴刻度配置（对象数组格式）
 * 3. markLines：水平参考线配置
 * 4. series.data：折线数据点，每个点包含：
 *    - dataId：唯一标识
 *    - value：测量值
 *    - date：日期时间
 *    - batch：批次号
 *    - status：0=不正常点（×标记），1或其他=正常点
 *    - name：操作者
 *    - controlStatus：质控状态（"在控"、"警告"、"失控"）
 *    - showSplitLine：是否显示实时分割线（可选）
 *    - remark：备注（可选）
 * 5. echartsConfig：图表配置项（参考 LJ 质控图配置）
 *
 * X轴数据提取：
 * - 不使用 xAxisData，X轴数据从 series.data 中提取
 * - 根据 xAxisType 配置选择显示：'date'-日期 | 'batch'-批次号
 */
export const zChartData = {
  limitUp: 9, // 极限最高值 - 超出此值的点会被截断显示在线上
  limitDown: 1, // 极限最低值 - 低于此值的点会被截断显示在线上

  // Y 轴数据配置（正整数 1-7）
  yAxisData: [
    { label: "-3SD", value: 2, color: "#ff0000" },
    { label: "-2SD", value: 3, color: "#ff9900" },
    { label: "-1SD", value: 4, color: "#666666", hidden: false }, // hidden为false，显示
    { label: "靶值", value: 5, color: "#00cc00" },
    { label: "+1SD", value: 6, color: "#666666", hidden: false }, // hidden为false，显示
    { label: "+2SD", value: 7, color: "#ff9900" },
    { label: "+3SD", value: 8, color: "#ff0000" }
    // 注：极限值会自动显示在Y轴上，不需要在yAxisData中定义
  ],
  // X轴数据（从后端传入，所有系列共享）
  xAxisData: ["2025-01-01 08:30:15", "2025-01-01 09:10:20", "2025-01-01 10:15:30", "2025-01-01 11:20:40", "2025-01-01 13:42:30", "2025-01-01 14:30:52", "2025-01-02 08:30:15", "2025-01-02 15:20:40", "2025-01-02 16:10:25", "2025-01-03 08:15:30", "2025-01-03 09:25:40", "2025-01-03 10:30:50"],
  // 水平参考线配置
  markLines: [
    { label: "+3SD", value: 8, color: "#ff0000" },
    { label: "+2SD", value: 7, color: "#ff9900" },
    { label: "+1SD", value: 6, color: "#999999", hidden: false }, // hidden为false，显示线
    { label: "靶值", value: 5, color: "#00cc00" },
    { label: "-1SD", value: 4, color: "#999999", hidden: false }, // hidden为false，显示线
    { label: "-2SD", value: 3, color: "#ff9900" },
    { label: "-3SD", value: 2, color: "#ff0000" }
    // 注：极限值线会自动添加，不需要在markLines中定义
  ],

  // 折线数据（新结构：normalData 和 excludedData 分开）
  series: [
    {
      name: "质控物1",
      // normalData - 正常点数据（status=1，三元素数组格式 [xIndex, yValue, dataObject]）
      normalData: [
        { dataId: "2025-01-01_1-1", value: 5.8, date: "2025-01-01 08:30:15", batch: "1-1", qcStatus: "0", operator: "张三", qcStatusName: "在控", measuredValue: 22.45 },
        null,
        { dataId: "2025-01-01_3-3", value: 4.3, date: "2025-01-01 10:15:30", batch: "1-3", qcStatus: "0", operator: "王五", qcStatusName: "在控", measuredValue: 23.12 },
        { dataId: "2025-01-01_4-4", value: 3.9, date: "2025-01-01 11:20:40", batch: "1-4", qcStatus: "0", operator: "赵六", qcStatusName: "在控", measuredValue: 21.88 },
        null,
        { dataId: "2025-01-01_6-6", value: 4.5, date: "2025-01-01 14:30:52", batch: "1-6", qcStatus: "0", operator: "张三", qcStatusName: "在控", measuredValue: 24.05, showSplitLine: true },
        { dataId: "2025-01-02_1-1", value: 5.2, date: "2025-01-02 08:30:15", batch: "2-1", qcStatus: "0", operator: "李四", qcStatusName: "在控", measuredValue: 26.3 },
        { dataId: "2025-01-02_2-2", value: 4.8, date: "2025-01-02 15:20:40", batch: "2-2", qcStatus: "0", operator: "王五", qcStatusName: "在控", measuredValue: 24.95 },
        null,
        { dataId: "2025-01-03_2-2", value: 4.0, date: "2025-01-03 08:15:30", batch: "3-2", qcStatus: "0", operator: "蓝洋", qcStatusName: "在控", measuredValue: 22.3, showSplitLine: true },
        { dataId: "2025-01-03_3-3", value: 5.6, date: "2025-01-03 09:25:40", batch: "3-3", qcStatus: "0", operator: "张三", qcStatusName: "在控", measuredValue: 27.1 },
        { dataId: "2025-01-03_4-4", value: 3.5, date: "2025-01-03 10:30:50", batch: "3-4", qcStatus: "0", operator: "李四", qcStatusName: "在控", measuredValue: 20.55 }
      ],
      // excludedData - 不正常点数据（status=0，三元素数组格式 [xIndex, yValue, dataObject]）
      excludedData: [
        null,
        { dataId: "2025-01-01_2-2", value: 7.2, date: "2025-01-01 09:10:20", batch: "1-2", qcStatus: "1", operator: "李四", qcStatusName: "警告", measuredValue: 32.8, showSplitLine: true },
        null,
        null,
        { dataId: "2025-01-01_5-5", value: 2.8, date: "2025-01-01 13:42:30", batch: "1-5", qcStatus: "2", operator: "蓝洋", qcStatusName: "失控", measuredValue: 18.2 },
        null,
        null,
        null,
        { dataId: "2025-01-02_3-3", value: 8.5, date: "2025-01-02 16:10:25", batch: "2-3", qcStatus: "2", operator: "赵六", qcStatusName: "失控", measuredValue: 38.5, remark: "超出极限最高值" },
        null,
        null,
        null
      ],
      color: "#333333"
      // symbol: 自动分配为 'circle'（第0个）
    },
    {
      name: "质控物2",
      // normalData - 正常点数据
      normalData: [
        { dataId: "2025-01-01_1-1", value: 5.8, date: "2025-01-01 08:30:15", batch: "1-1", qcStatus: "0", operator: "张三", qcStatusName: "在控", measuredValue: 28.5 },
        null,
        { dataId: "2025-01-01_3-3", value: 4.7, date: "2025-01-01 10:15:30", batch: "1-3", qcStatus: "0", operator: "王五", qcStatusName: "在控", measuredValue: 24.8 },
        { dataId: "2025-01-01_4-4", value: 5.3, date: "2025-01-01 11:20:40", batch: "1-4", qcStatus: "0", operator: "赵六", qcStatusName: "在控", measuredValue: 26.9 },
        null,
        { dataId: "2025-01-01_6-6", value: 5.1, date: "2025-01-01 14:30:52", batch: "1-6", qcStatus: "0", operator: "张三", qcStatusName: "在控", measuredValue: 26.2 },
        { dataId: "2025-01-02_1-1", value: 4.5, date: "2025-01-02 08:30:15", batch: "2-1", qcStatus: "0", operator: "李四", qcStatusName: "在控", measuredValue: 24.0 },
        { dataId: "2025-01-02_2-2", value: 5.9, date: "2025-01-02 15:20:40", batch: "2-2", qcStatus: "0", operator: "王五", qcStatusName: "在控", measuredValue: 29.1 },
        null,
        { dataId: "2025-01-03_2-2", value: 5.2, date: "2025-01-03 08:15:30", batch: "3-2", qcStatus: "0", operator: "蓝洋", qcStatusName: "在控", measuredValue: 26.5, showSplitLine: true },
        { dataId: "2025-01-03_3-3", value: 4.8, date: "2025-01-03 09:25:40", batch: "3-3", qcStatus: "0", operator: "张三", qcStatusName: "在控", measuredValue: 25.2 },
        { dataId: "2025-01-03_4-4", value: 5.4, date: "2025-01-03 10:30:50", batch: "3-4", qcStatus: "0", operator: "李四", qcStatusName: "在控", measuredValue: 27.3 }
      ],
      // excludedData - 不正常点数据
      excludedData: [
        null,
        { dataId: "2025-01-01_2-2", value: 2.5, date: "2025-01-01 09:10:20", batch: "1-2", qcStatus: "2", operator: "李四", qcStatusName: "失控", measuredValue: 17.5, showSplitLine: true },
        null,
        null,
        { dataId: "2025-01-01_5-5", value: 7.5, date: "2025-01-01 13:42:30", batch: "1-5", qcStatus: "1", operator: "蓝洋", qcStatusName: "警告", measuredValue: 34.2 },
        null,
        null,
        null,
        { dataId: "2025-01-02_3-3", value: 1.8, date: "2025-01-02 16:10:25", batch: "2-3", qcStatus: "2", operator: "赵六", qcStatusName: "失控", measuredValue: 15.1, remark: "超出极限最低值" },
        null,
        null,
        null
      ],
      color: "#1976D2"
      // symbol: 自动分配为 'rect'（第1个）
    }
  ],

  // 图表配置（使用 LJ 质控图配置项）
  echartsConfig: {
    xAxisType: "date", // X轴显示方式：'date'-日期 | 'batch'-批次号
    showSplitLine: false, // 显示实时分割线（深绿色竖线，默认false）
    showLine: true, // 显示折线
    showSymbol: true, // 显示数据点
    showPoints: true, // 显示质控点（包括叉叉标记，默认true）
    connectNulls: false, // 连接空数据点
    showVerticalLine: false, // 质控竖线（从点到X轴的垂直连线，默认false）
    verticalLineColor: "#cccccc", // 质控竖线颜色（浅灰色，非必传）
    hiddenTopLine: true, // 是否隐藏封顶线（默认显示，非必传）
    warningColor: "#FF9933", // 警告线颜色（橙色，非必传）
    outOfControlColor: "#E53935", // 失控线颜色（红色，非必传）
    splitLineColor: "#2E7D32", // 实时分割线颜色（深绿色，非必传）
    // 标签显示配置（参考 LJ 质控图）
    showDate: false, // 质控点显示--质控日期（默认false）
    showStatus: false, // 质控点显示--质控状态（默认false）
    showResult: true, // 质控点显示--质控结果（默认true）
    showOperator: false, // 质控点显示--操作者（默认false）
    padZero: false // 质控数据精度不够是否补0（默认false）
    // 注意：Z图固定使用折线，不使用平滑曲线
    // 注意：limitUp 和 limitDown 已移到 zChartData 顶层
  }
};

/**
 * 空 series 测试数据
 * 用于验证即使没有数据系列，水平参考线（markLine）仍然正常显示
 */
export const emptySeriesData = {
  target: null,
  sd: null,
  targetValueStartDate: null,
  targetValueEndDate: null,
  qcName: null,
  limitUp: 8,
  limitDown: 0.5,
  qcData: null,
  markLines: [
    {
      label: "-3SD",
      value: 1,
      color: "#ff0000"
    },
    {
      label: "-2SD",
      value: 2,
      color: "#ff9900"
    },
    {
      label: "-1SD",
      value: 3,
      color: "#666666"
    },
    {
      label: "靶值",
      value: 4,
      color: "#00cc00"
    },
    {
      label: "+1SD",
      value: 5,
      color: "#666666"
    },
    {
      label: "+2SD",
      value: 6,
      color: "#ff9900"
    },
    {
      label: "+3SD",
      value: 7,
      color: "#ff0000"
    }
  ],
  series: [
    {
      name: "Bio-Rad-M",
      color: "#333333",
      data: null,
      normalData: [
        null,
        {
          dataId: 15300,
          value: 6.615,
          measuredValue: "379",
          status: 1,
          qualitativeResult: "",
          date: "2026-02-02 10:03:30",
          batch: "1",
          instrumentTime: [2026, 2, 2, 10, 3, 30],
          instrumentDate: null,
          qcStatus: "1",
          qcStatusName: null,
          operator: null,
          remark: null,
          instrumentName: "迈瑞",
          qcName: "Bio-Rad-M",
          batchName: "20260130",
          itemName: "尿素氮/肌酐",
          reagentName: null,
          reagentBatchNo: null,
          batchNo: null,
          ruleName: null,
          originalInstrumentResult: null,
          testMethod: null,
          resultUnit: null,
          instQcMatItemPeriodId: 43,
          batchId: 32,
          showSplitLine: null,
          qcType: 0,
          calibratorName: null,
          calibratorBatchNo: null
        },
        {
          dataId: 15305,
          value: 6.541,
          measuredValue: "378.03",
          status: 1,
          qualitativeResult: "",
          date: "2026-02-02 10:30:08",
          batch: "2",
          instrumentTime: [2026, 2, 2, 10, 30, 8],
          instrumentDate: null,
          qcStatus: "2",
          qcStatusName: null,
          operator: null,
          remark: null,
          instrumentName: "迈瑞",
          qcName: "Bio-Rad-M",
          batchName: "20260130",
          itemName: "尿素氮/肌酐",
          reagentName: null,
          reagentBatchNo: null,
          batchNo: null,
          ruleName: null,
          originalInstrumentResult: null,
          testMethod: null,
          resultUnit: null,
          instQcMatItemPeriodId: 43,
          batchId: 32,
          showSplitLine: null,
          qcType: 0,
          calibratorName: null,
          calibratorBatchNo: null
        },
        {
          dataId: 15324,
          value: 5.046,
          measuredValue: "358.6",
          status: 1,
          qualitativeResult: "",
          date: "2026-02-02 15:43:58",
          batch: "3",
          instrumentTime: [2026, 2, 2, 15, 43, 58],
          instrumentDate: null,
          qcStatus: "0",
          qcStatusName: null,
          operator: null,
          remark: null,
          instrumentName: "迈瑞",
          qcName: "Bio-Rad-M",
          batchName: "20260130",
          itemName: "尿素氮/肌酐",
          reagentName: null,
          reagentBatchNo: null,
          batchNo: null,
          ruleName: null,
          originalInstrumentResult: null,
          testMethod: null,
          resultUnit: null,
          instQcMatItemPeriodId: 43,
          batchId: 32,
          showSplitLine: null,
          qcType: 0,
          calibratorName: null,
          calibratorBatchNo: null
        },
        {
          dataId: 15325,
          value: 3.369,
          measuredValue: "336.8",
          status: 1,
          qualitativeResult: "",
          date: "2026-02-02 15:44:30",
          batch: "4",
          instrumentTime: [2026, 2, 2, 15, 44, 30],
          instrumentDate: null,
          qcStatus: "0",
          qcStatusName: null,
          operator: null,
          remark: null,
          instrumentName: "迈瑞",
          qcName: "Bio-Rad-M",
          batchName: "20260130",
          itemName: "尿素氮/肌酐",
          reagentName: null,
          reagentBatchNo: null,
          batchNo: null,
          ruleName: null,
          originalInstrumentResult: null,
          testMethod: null,
          resultUnit: null,
          instQcMatItemPeriodId: 43,
          batchId: 32,
          showSplitLine: null,
          qcType: 0,
          calibratorName: null,
          calibratorBatchNo: null
        },
        {
          dataId: 15326,
          value: 2.169,
          measuredValue: "321.2",
          status: 1,
          qualitativeResult: "",
          date: "2026-02-02 15:44:44",
          batch: "5",
          instrumentTime: [2026, 2, 2, 15, 44, 44],
          instrumentDate: null,
          qcStatus: "0",
          qcStatusName: null,
          operator: null,
          remark: null,
          instrumentName: "迈瑞",
          qcName: "Bio-Rad-M",
          batchName: "20260130",
          itemName: "尿素氮/肌酐",
          reagentName: null,
          reagentBatchNo: null,
          batchNo: null,
          ruleName: null,
          originalInstrumentResult: null,
          testMethod: null,
          resultUnit: null,
          instQcMatItemPeriodId: 43,
          batchId: 32,
          showSplitLine: null,
          qcType: 0,
          calibratorName: null,
          calibratorBatchNo: null
        },
        {
          dataId: 15327,
          value: 1.492,
          measuredValue: "312.4",
          status: 1,
          qualitativeResult: "",
          date: "2026-02-02 15:44:57",
          batch: "6",
          instrumentTime: [2026, 2, 2, 15, 44, 57],
          instrumentDate: null,
          qcStatus: "1",
          qcStatusName: null,
          operator: null,
          remark: null,
          instrumentName: "迈瑞",
          qcName: "Bio-Rad-M",
          batchName: "20260130",
          itemName: "尿素氮/肌酐",
          reagentName: null,
          reagentBatchNo: null,
          batchNo: null,
          ruleName: null,
          originalInstrumentResult: null,
          testMethod: null,
          resultUnit: null,
          instQcMatItemPeriodId: 43,
          batchId: 32,
          showSplitLine: null,
          qcType: 0,
          calibratorName: null,
          calibratorBatchNo: null
        },
        {
          dataId: 15328,
          value: 6.769,
          measuredValue: "381",
          status: 1,
          qualitativeResult: "",
          date: "2026-02-02 15:48:38",
          batch: "7",
          instrumentTime: [2026, 2, 2, 15, 48, 38],
          instrumentDate: null,
          qcStatus: "2",
          qcStatusName: null,
          operator: null,
          remark: null,
          instrumentName: "迈瑞",
          qcName: "Bio-Rad-M",
          batchName: "20260130",
          itemName: "尿素氮/肌酐",
          reagentName: null,
          reagentBatchNo: null,
          batchNo: null,
          ruleName: null,
          originalInstrumentResult: null,
          testMethod: null,
          resultUnit: null,
          instQcMatItemPeriodId: 43,
          batchId: 32,
          showSplitLine: 1,
          qcType: 0,
          calibratorName: null,
          calibratorBatchNo: null
        },
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ],
      excludedData: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null]
    }
  ],
  colors: {
    outOfControl: "#E53935",
    warning: "#FF9933",
    target: "#6CB542",
    attention: "#666666",
    normal: "#6CB542"
  },
  qcType: null,
  yAxisData: [
    {
      label: "-3SD",
      value: 1,
      color: "#ff0000"
    },
    {
      label: "-2SD",
      value: 2,
      color: "#ff9900"
    },
    {
      label: "-1SD",
      value: 3,
      color: "#666666"
    },
    {
      label: "靶值",
      value: 4,
      color: "#00cc00"
    },
    {
      label: "+1SD",
      value: 5,
      color: "#666666"
    },
    {
      label: "+2SD",
      value: 6,
      color: "#ff9900"
    },
    {
      label: "+3SD",
      value: 7,
      color: "#ff0000"
    }
  ],
  xAxisData: [
    "2026-02-01 00:00:00",
    "2026-02-02 10:03:30",
    "2026-02-02 10:30:08",
    "2026-02-02 15:43:58",
    "2026-02-02 15:44:30",
    "2026-02-02 15:44:44",
    "2026-02-02 15:44:57",
    "2026-02-02 15:48:38",
    "2026-02-03 00:00:00",
    "2026-02-04 00:00:00",
    "2026-02-05 00:00:00",
    "2026-02-06 00:00:00",
    "2026-02-07 00:00:00",
    "2026-02-08 00:00:00",
    "2026-02-09 00:00:00",
    "2026-02-10 00:00:00",
    "2026-02-11 00:00:00",
    "2026-02-12 00:00:00",
    "2026-02-13 00:00:00",
    "2026-02-14 00:00:00",
    "2026-02-15 00:00:00",
    "2026-02-16 00:00:00",
    "2026-02-17 00:00:00",
    "2026-02-18 00:00:00",
    "2026-02-19 00:00:00",
    "2026-02-20 00:00:00",
    "2026-02-21 00:00:00",
    "2026-02-22 00:00:00",
    "2026-02-23 00:00:00",
    "2026-02-24 00:00:00",
    "2026-02-25 00:00:00",
    "2026-02-26 00:00:00",
    "2026-02-27 00:00:00",
    "2026-02-28 00:00:00"
  ],
  // 图表配置（使用 LJ 质控图配置项）
  echartsConfig: {
    xAxisType: "date", // X轴显示方式：'date'-日期 | 'batch'-批次号
    showSplitLine: false, // 显示实时分割线（深绿色竖线，默认false）
    showLine: true, // 显示折线
    showSymbol: true, // 显示数据点
    showPoints: true, // 显示质控点（包括叉叉标记，默认true）
    connectNulls: false, // 连接空数据点
    showVerticalLine: false, // 质控竖线（从点到X轴的垂直连线，默认false）
    verticalLineColor: "#cccccc", // 质控竖线颜色（浅灰色，非必传）
    hiddenTopLine: true, // 是否隐藏封顶线（默认显示，非必传）
    warningColor: "#FF9933", // 警告线颜色（橙色，非必传）
    outOfControlColor: "#E53935", // 失控线颜色（红色，非必传）
    splitLineColor: "#2E7D32", // 实时分割线颜色（深绿色，非必传）
    // 标签显示配置（参考 LJ 质控图）
    showDate: false, // 质控点显示--质控日期（默认false）
    showStatus: false, // 质控点显示--质控状态（默认false）
    showResult: true, // 质控点显示--质控结果（默认true）
    showOperator: false, // 质控点显示--操作者（默认false）
    padZero: false // 质控数据精度不够是否补0（默认false）
    // 注意：Z图固定使用折线，不使用平滑曲线
    // 注意：limitUp 和 limitDown 已移到 zChartData 顶层
  }
};

/**
 * 折线段和拐点根据下一个点状态着色示例数据
 * 
 * 功能说明：
 * - 每个折线段的颜色由下一个点的 qcStatus 决定
 * - 拐点的颜色也由下一个点的 qcStatus 决定
 * - qcStatus 映射：
 *   - "0" - 在控（绿色 #6CB542）
 *   - "1" - 警告（橙色 #FF9933）
 *   - "2" - 失控（红色 #E53935）
 * 
 * 案例场景：
 * - 点1→点2：绿色（点2在控） - 点1显示绿色
 * - 点2→点3：橙色（点3警告） - 点2显示橙色
 * - 点3→点4：红色（点4失控） - 点3显示红色
 * - 点4→点5：绿色（点5在控） - 点4显示绿色
 * - 点5→点6：橙色（点6警告） - 点5显示橙色
 * - 点6：最后一个点使用自己的状态（橙色）
 */
export const statusColorDemo = {
  limitUp: 9,
  limitDown: 1,

  yAxisData: [
    { label: "-3SD", value: 2, color: "#ff0000" },
    { label: "-2SD", value: 3, color: "#ff9900" },
    { label: "-1SD", value: 4, color: "#666666" },
    { label: "靶值", value: 5, color: "#00cc00" },
    { label: "+1SD", value: 6, color: "#666666" },
    { label: "+2SD", value: 7, color: "#ff9900" },
    { label: "+3SD", value: 8, color: "#ff0000" }
  ],

  xAxisData: [
    "2025-03-01 08:00:00",
    "2025-03-01 09:00:00",
    "2025-03-01 10:00:00",
    "2025-03-01 11:00:00",
    "2025-03-01 12:00:00",
    "2025-03-01 13:00:00"
  ],

  markLines: [
    { label: "+3SD", value: 8, color: "#ff0000" },
    { label: "+2SD", value: 7, color: "#ff9900" },
    { label: "+1SD", value: 6, color: "#999999" },
    { label: "靶值", value: 5, color: "#00cc00" },
    { label: "-1SD", value: 4, color: "#999999" },
    { label: "-2SD", value: 3, color: "#ff9900" },
    { label: "-3SD", value: 2, color: "#ff0000" }
  ],

  series: [
    {
      name: "质控物A",
      normalData: [
        { 
          dataId: "001", 
          value: 4.5, 
          date: "2025-03-01 08:00:00", 
          batch: "1", 
          qcStatus: "0", 
          operator: "张三", 
          qcStatusName: "在控", 
          measuredValue: 23.5 
        },
        { 
          dataId: "002", 
          value: 5.8, 
          date: "2025-03-01 09:00:00", 
          batch: "2", 
          qcStatus: "0", 
          operator: "李四", 
          qcStatusName: "在控", 
          measuredValue: 27.8 
        },
        { 
          dataId: "003", 
          value: 7.2, 
          date: "2025-03-01 10:00:00", 
          batch: "3", 
          qcStatus: "1", 
          operator: "王五", 
          qcStatusName: "警告", 
          measuredValue: 32.1 
        },
        { 
          dataId: "004", 
          value: 5.2, 
          date: "2025-03-01 11:00:00", 
          batch: "4", 
          qcStatus: "2", 
          operator: "赵六", 
          qcStatusName: "失控", 
          measuredValue: 26.2 
        },
        { 
          dataId: "005", 
          value: 6.5, 
          date: "2025-03-01 12:00:00", 
          batch: "5", 
          qcStatus: "0", 
          operator: "孙七", 
          qcStatusName: "在控", 
          measuredValue: 29.5 
        },
        { 
          dataId: "006", 
          value: 4.8, 
          date: "2025-03-01 13:00:00", 
          batch: "6", 
          qcStatus: "1", 
          operator: "周八", 
          qcStatusName: "警告", 
          measuredValue: 24.8 
        }
      ],
      excludedData: [],
      color: "#333333",
      symbol: "circle"
    },
    {
      name: "质控物B",
      normalData: [
        { 
          dataId: "B001", 
          value: 3.8, 
          date: "2025-03-01 08:00:00", 
          batch: "1", 
          qcStatus: "0", 
          operator: "张三", 
          qcStatusName: "在控", 
          measuredValue: 20.5 
        },
        { 
          dataId: "B002", 
          value: 6.2, 
          date: "2025-03-01 09:00:00", 
          batch: "2", 
          qcStatus: "2", // 失控 - B002到B003线段为红色
          operator: "李四", 
          qcStatusName: "失控", 
          measuredValue: 28.2 
        },
        { 
          dataId: "B003", 
          value: 4.2, 
          date: "2025-03-01 10:00:00", 
          batch: "3", 
          qcStatus: "0", // 在控 - B003到B004线段为绿色
          operator: "王五", 
          qcStatusName: "在控", 
          measuredValue: 22.5 
        },
        { 
          dataId: "B004", 
          value: 7.5, 
          date: "2025-03-01 11:00:00", 
          batch: "4", 
          qcStatus: "1", // 警告 - B004到B005线段为橙色
          operator: "赵六", 
          qcStatusName: "警告", 
          measuredValue: 33.8 
        },
        { 
          dataId: "B005", 
          value: 5.5, 
          date: "2025-03-01 12:00:00", 
          batch: "5", 
          qcStatus: "0", // 在控 - B005到B006线段为绿色
          operator: "孙七", 
          qcStatusName: "在控", 
          measuredValue: 26.0 
        },
        { 
          dataId: "B006", 
          value: 4.0, 
          date: "2025-03-01 13:00:00", 
          batch: "6", 
          qcStatus: "0", // 在控 - 最后一个点用自己的状态（绿色）
          operator: "周八", 
          qcStatusName: "在控", 
          measuredValue: 21.0 
        }
      ],
      excludedData: [],
      color: "#1976D2",
      symbol: "triangle"
    }
  ],

  echartsConfig: {
    xAxisType: "date",
    showSplitLine: false,
    showLine: true,
    showSymbol: true,
    showPoints: true,
    connectNulls: false,
    showVerticalLine: false,
    verticalLineColor: "#cccccc",
    hiddenTopLine: true,
    warningColor: "#FF9933",
    outOfControlColor: "#E53935",
    splitLineColor: "#2E7D32",
    showDate: false,
    showStatus: true,
    showResult: true,
    showOperator: false,
    padZero: false
  }
};
