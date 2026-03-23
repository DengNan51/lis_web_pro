/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-29 17:37:04
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-22 13:44:27
 * @FilePath: \lis_web\src\views\zk\echarts\LJ_echarts\mockData.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * Levey-Jennings 质控图 Mock 数据
 * 使用外部传入的 Y 轴数据和水平参考线
 */

/**
 * 自定义质控数据 - 使用正整数 Y 轴值（1-7）
 * Y 轴数据通过外部传入，不再通过靶值和标准差自动计算
 */
export const customQcData = {
  qcName: "质控物1",
  target: 5, // Y 轴上的靶值位置
  sd: 1, // Y 轴间隔
  limitUp: 9, // 极限最高值 - 超出此值的点会被截断显示在线上
  limitDown: 1, // 极限最低值 - 低于此值的点会被截断显示在线上

  // 图表配置
  echartsConfig: {
    xAxisType: "date", // X轴显示方式：batch-批次, date-日期
    showDate: false, // 质控点显示--质控日期
    showStatus: false, // 质控点显示--质控状态
    showResult: false, // 质控点显示--质控结果（默认勾选）
    showOperator: false, // 质控点显示--操作者
    showVerticalLine: false, // 质控点显示--质控竖线（从点到X轴的垂直连线，默认不勾选）
    showSplitLine: true, // 显示质控实时分割线（深绿色竖线，默认不勾选）
    showLine: true, // 显示质控图（折线，默认勾选）
    showPoints: true, // 显示质控点（控制 excludedQcData 叉叉点的显示，默认勾选）
    padZero: false, // 质控数据精度不够是否补0
    warningColor: "#FF9933", // 警告线颜色
    outOfControlColor: "#E53935", // 失控线颜色
    verticalLineColor: "#CCCCCC", // 质控竖线颜色（浅灰色，非必传）
    splitLineColor: "#2E7D32", // 实时分割线颜色（深绿色，非必传）
    hiddenTopLine: false // 是否隐藏封顶线（默认显示，非必传）
  },
  // Y 轴数据配置（正整数 1-7）
  yAxisData: [
    { label: "-3SD", value: 2, color: "#ff0000" }, // 最底部
    { label: "-2SD", value: 3, color: "#ff9900" },
    { label: "-1SD", value: 4, color: "#666666", hidden: false }, // hidden为false，显示
    { label: "靶值", value: 5, color: "#00cc00" }, // 中间位置
    { label: "+1SD", value: 6, color: "#666666", hidden: false }, // hidden为false，显示
    { label: "+2SD", value: 7, color: "#ff9900" },
    { label: "+3SD", value: 8, color: "#ff0000" } // 最顶部
    // 注：极限值会自动显示在Y轴上，不需要在yAxisData中定义
  ],

  // 水平参考线配置
  markLines: [
    { label: "+3SD", value: 8, color: "#ff0000" },
    { label: "+2SD", value: 7, color: "#ff9900" },
    { label: "+1SD", value: 6, color: "#999999", hidden: false }, // hidden为false，显示线
    { label: "靶值", value: 5, color: "#00cc00" }, // 靶值作为绿色参考线
    { label: "-1SD", value: 4, color: "#999999", hidden: false }, // hidden为false，显示线
    { label: "-2SD", value: 3, color: "#ff9900" },
    { label: "-3SD", value: 2, color: "#ff0000" }
    // 注：极限值线会自动添加，不需要在markLines中定义
  ],

  // 颜色配置（控制折线段和数据点颜色）
  colors: {
    outOfControl: "#E53935", // 失控区域颜色（红色）- value >= 7 或 value <= 1
    warning: "#FF9933", // 警告区域颜色（橙色）- value >= 6 或 value <= 2
    normal: "#6CB542", // 正常区域颜色（绿色）- 其他范围
    target: "#6CB542", // 靶值线颜色（绿色）
    attention: "#666666" // 注意线颜色（灰色）
  },

  // 质控数据点（值对应 1-7 范围）
  // status 字段说明：
  //   - status !== 0 或不传：正常质控点（圆形标记，参与折线连接）
  //   - status === 0：不正常质控点（X 标记，不参与折线连接）
  //
  // 定位逻辑（重要）：
  //   - X 轴按 date/batch 去重后生成（相同日期/批次的多个点会在同一个X轴位置）
  //   - 正常点：在对应的 X 轴位置显示圆形，相邻正常点之间用折线连接
  //   - 不正常点：在对应的 X 轴位置显示 X 标记，不参与折线连接
  //   - 例如：date=['2021-12-01', '2021-12-01', '2021-12-02'] -> X轴去重后为['2021-12-01', '2021-12-02']
  //     前两个数据点都会显示在 X=0 位置，第三个数据点显示在 X=1 位置
  qcData: [
    {
      dataId: "qc_20211201_001", // 数据唯一标识（推荐）
      date: "2021-12-01 08:30:15", // 日期字段（xAxisType='date'时显示）
      value: 4.0, // Y 轴数值（1-7 范围）
      result: 22.45, // 检验结果（实际测量值）
      batch: "1-1", // 批次号（xAxisType='batch'时显示）
      status: 0, // 状态：1=正常点（圆形）
      controlStatus: "在控", // 失控判定
      violatedRules: "", // 违反规则
      originalResult: "", // 原始结果
      operator: "李四", // 操作者
      remark: "" // 备注
    },
    {
      dataId: "qc_20211202_001",
      date: "2021-12-02 09:10:20",
      value: 4.8,
      result: 28.5,
      batch: "2-2",
      status: 0, // 正常点（圆形，参与折线）
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_202112022_002",
      date: "2021-12-02 09:10:20",
      value: 4.8,
      result: 28.5,
      batch: "2-2",
      status: 1, // 正常点（圆形，参与折线）
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: "",
      showSplitLine: true // 显示质控实时分割线
    },
    {
      // 不正常点示例（X标记）
      // 根据 date="2021-12-02" 在 X 轴上查找对应位置（batch 2），独立打 X 标记
      // 与上面的正常点没有关联关系
      dataId: "qc_20211202_002", // 独立的 dataId
      date: "2021-12-02 14:22:40", // 同一天的不同检测
      value: 6.2,
      result: 78.32,
      batch: "2-2", // 用于 batch 模式下定位
      status: 0, // status=0 表示不正常点（X 标记，不参与折线）
      controlStatus: "警告",
      violatedRules: "1-2s",
      originalResult: "",
      operator: "王五",
      remark: "数据异常，不参与统计"
    },
    {
      dataId: "qc_20211203_001",
      date: "2021-12-03 10:15:30",
      value: 4.3,
      result: 24.18,
      batch: "3-3",
      status: 1, // 正常点
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20211204_001",
      date: "2021-12-04 20:44:26",
      value: 3.9,
      result: 22.45,
      batch: "4-4",
      status: 1, // 正常点
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "蓝洋",
      remark: ""
    },
    {
      // 不正常点示例（X标记）
      // 根据 date="2021-12-04" 在 X 轴上查找对应位置（batch 4），独立打 X 标记
      dataId: "qc_20211204_002", // 独立的 dataId
      date: "2021-12-04 15:30:20", // 同一天的不同检测
      value: 5.8,
      result: 68.5,
      batch: "4-4", // 用于 batch 模式下定位
      status: 0, // status=0 表示不正常点（X 标记，不参与折线）
      operator: "李四",
      remark: "数据异常，不参与统计"
    },
    {
      dataId: "qc_20211205_001",
      date: "2021-12-05 09:05:18",
      value: 2.1,
      result: 8.67,
      batch: "5-5",
      status: 1, // 正常点
      controlStatus: "警告",
      violatedRules: "1-2s",
      originalResult: "",
      operator: "赵六",
      remark: "",
      showSplitLine: true // 显示质控实时分割线
    },
    {
      dataId: "qc_20211206_001",
      date: "2021-12-06 16:30:52",
      value: 4.5,
      result: 25.9,
      batch: "6-6",
      status: 1, // 正常点
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      // 不正常点示例（X标记）
      // 根据 date="2021-12-06" 在 X 轴上查找对应位置（batch 6），独立打 X 标记
      dataId: "qc_20211206_002", // 独立的 dataId
      date: "2021-12-06 09:15:45", // 同一天的不同检测
      value: 2.5,
      result: 12.3,
      batch: "6-6", // 用于 batch 模式下定位
      status: 0, // status=0 表示不正常点（X 标记，不参与折线）
      operator: "王五",
      remark: "重复检测，舍弃数据"
    },
    {
      dataId: "qc_20211207_001",
      date: "2021-12-07 11:20:40",
      value: 4.1,
      result: 23.06,
      batch: "7-7",
      status: 1, // 正常点
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20211208_001",
      date: "2021-12-08 13:42:30",
      value: 1.2,
      result: -8.45,
      batch: "8-8",
      status: 1, // 正常点
      controlStatus: "失控",
      violatedRules: "1-3s",
      originalResult: "",
      operator: "张三",
      remark: "仪器异常"
    },
    {
      // 测试极限值截断 - 超过上限
      dataId: "qc_20211209_001",
      date: "2021-12-09 10:15:20",
      value: 10, // 超过极限值7.2，会被截断显示在7.2
      result: 150.5,
      batch: "9-9",
      status: 1, // 正常点
      controlStatus: "极端异常",
      violatedRules: "超出极限",
      originalResult: "",
      operator: "王五",
      remark: "测试极限上限截断"
    },
    {
      // 测试极限值截断 - 低于下限
      dataId: "qc_20211210_001",
      date: "2021-12-10 14:22:10",
      value: 0.5, // 低于极限值0.8，会被截断显示在0.8
      result: -50.3,
      batch: "10-10",
      status: 1, // 正常点
      controlStatus: "极端异常",
      violatedRules: "超出极限",
      originalResult: "",
      operator: "赵六",
      remark: "测试极限下限截断"
    },
    {
      dataId: "qc_20211211_001",
      date: "2021-12-11 16:30:52",
      value: 4.5,
      result: 25.9,
      batch: "11-11",
      status: 1, // 正常点
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      // 不正常点示例（X标记）
      // 根据 date="2021-12-06" 在 X 轴上查找对应位置（batch 6），独立打 X 标记
      dataId: "qc_20211212_002", // 独立的 dataId
      date: "2021-12-12 09:15:45", // 同一天的不同检测
      value: 20,
      result: 12.3,
      batch: "6-6", // 用于 batch 模式下定位
      status: 1, // status=0 表示不正常点（X 标记，不参与折线）
      operator: "王五",
      remark: "重复检测，舍弃数据"
    },
    {
      dataId: "qc_20211213_002", // 独立的 dataId
      date: "2021-12-13 09:15:45", // 同一天的不同检测
      value: 20,
      result: 12.3,
      batch: "6-6", // 用于 batch 模式下定位
      status: 0, // status=0 表示不正常点（X 标记，不参与折线）
      operator: "王五",
      remark: "重复检测，舍弃数据",
      showSplitLine: true // 显示质控实时分割线
    },
    {
      dataId: "qc_20211214_002", // 独立的 dataId
      date: "2021-12-14 09:15:45", // 同一天的不同检测
      value: 20,
      result: 12.3,
      batch: "6-6", // 用于 batch 模式下定位
      status: 1, // status=0 表示不正常点（X 标记，不参与折线）
      operator: "王五",
      remark: "重复检测，舍弃数据"
    },
    {
      dataId: "qc_20211215_001",
      date: "2021-12-15 08:30:15",
      value: 5.2,
      result: 29.8,
      batch: "15-15",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20211216_001",
      date: "2021-12-16 09:20:30",
      value: 4.8,
      result: 27.5,
      batch: "16-16",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20211217_001",
      date: "2021-12-17 10:45:20",
      value: 5.5,
      result: 31.2,
      batch: "17-17",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20211218_001",
      date: "2021-12-18 11:10:45",
      value: 4.2,
      result: 24.6,
      batch: "18-18",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20211219_001",
      date: "2021-12-19 14:30:20",
      value: 6.8,
      result: 45.3,
      batch: "19-19",
      status: 1,
      controlStatus: "警告",
      violatedRules: "1-2s",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20211220_001",
      date: "2021-12-20 08:15:30",
      value: 5.0,
      result: 28.0,
      batch: "20-20",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20211220_002",
      date: "2021-12-20 15:22:40",
      value: 3.2,
      result: 18.5,
      batch: "20-20",
      status: 0,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: "重复测试数据"
    },
    {
      dataId: "qc_20211221_001",
      date: "2021-12-21 09:30:15",
      value: 4.6,
      result: 26.4,
      batch: "21-21",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20211222_001",
      date: "2021-12-22 10:20:50",
      value: 5.3,
      result: 30.1,
      batch: "22-22",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20211223_001",
      date: "2021-12-23 11:45:30",
      value: 3.5,
      result: 20.2,
      batch: "23-23",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20211224_001",
      date: "2021-12-24 08:50:20",
      value: 2.8,
      result: 15.8,
      batch: "24-24",
      status: 1,
      controlStatus: "警告",
      violatedRules: "1-2s",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20211225_001",
      date: "2021-12-25 09:15:45",
      value: 4.9,
      result: 27.8,
      batch: "25-25",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20211226_001",
      date: "2021-12-26 10:30:20",
      value: 5.6,
      result: 32.5,
      batch: "26-26",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20211227_001",
      date: "2021-12-27 11:20:15",
      value: 4.4,
      result: 25.3,
      batch: "27-27",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20211228_001",
      date: "2021-12-28 14:15:30",
      value: 7.5,
      result: 52.8,
      batch: "28-28",
      status: 1,
      controlStatus: "警告",
      violatedRules: "1-2s",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20211228_002",
      date: "2021-12-28 16:45:20",
      value: 6.5,
      result: 42.1,
      batch: "28-28",
      status: 0,
      controlStatus: "警告",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: "复测数据异常"
    },
    {
      dataId: "qc_20211229_001",
      date: "2021-12-29 08:30:40",
      value: 5.1,
      result: 28.9,
      batch: "29-29",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20211230_001",
      date: "2021-12-30 09:20:15",
      value: 4.7,
      result: 26.8,
      batch: "30-30",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20211231_001",
      date: "2021-12-31 10:15:50",
      value: 5.4,
      result: 30.8,
      batch: "31-31",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20220101_001",
      date: "2022-01-01 08:45:20",
      value: 3.8,
      result: 21.9,
      batch: "32-32",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220102_001",
      date: "2022-01-02 09:30:15",
      value: 6.2,
      result: 38.5,
      batch: "33-33",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20220103_001",
      date: "2022-01-03 10:20:40",
      value: 4.3,
      result: 24.8,
      batch: "34-34",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20220104_001",
      date: "2022-01-04 11:15:20",
      value: 2.3,
      result: 11.5,
      batch: "35-35",
      status: 1,
      controlStatus: "警告",
      violatedRules: "1-2s",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20220105_001",
      date: "2022-01-05 08:50:30",
      value: 5.2,
      result: 29.6,
      batch: "36-36",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220106_001",
      date: "2022-01-06 09:35:15",
      value: 4.9,
      result: 27.9,
      batch: "37-37",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20220107_001",
      date: "2022-01-07 10:40:20",
      value: 8.5,
      result: 68.2,
      batch: "38-38",
      status: 1,
      controlStatus: "失控",
      violatedRules: "1-3s",
      originalResult: "",
      operator: "李四",
      remark: "仪器校准异常"
    },
    {
      dataId: "qc_20220108_001",
      date: "2022-01-08 08:20:45",
      value: 5.0,
      result: 28.2,
      batch: "39-39",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20220109_001",
      date: "2022-01-09 09:15:30",
      value: 4.6,
      result: 26.2,
      batch: "40-40",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220110_001",
      date: "2022-01-10 10:30:20",
      value: 5.7,
      result: 33.1,
      batch: "41-41",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20220111_001",
      date: "2022-01-11 11:20:15",
      value: 3.6,
      result: 20.8,
      batch: "42-42",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20220111_002",
      date: "2022-01-11 15:45:30",
      value: 7.2,
      result: 48.5,
      batch: "42-42",
      status: 0,
      controlStatus: "警告",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: "异常数据舍弃",
      showSplitLine: true //显示实时分割线
    },
    {
      dataId: "qc_20220112_001",
      date: "2022-01-12 08:30:40",
      value: 4.8,
      result: 27.3,
      batch: "43-43",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220113_001",
      date: "2022-01-13 09:40:20",
      value: 5.3,
      result: 30.2,
      batch: "44-44",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20220114_001",
      date: "2022-01-14 10:25:15",
      value: 0.3,
      result: -62.5,
      batch: "45-45",
      status: 1,
      controlStatus: "失控",
      violatedRules: "超出极限",
      originalResult: "",
      operator: "李四",
      remark: "极限下限截断测试"
    },
    {
      dataId: "qc_20220115_001",
      date: "2022-01-15 11:15:30",
      value: 5.1,
      result: 28.7,
      batch: "46-46",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20220116_001",
      date: "2022-01-16 08:50:45",
      value: 4.4,
      result: 25.1,
      batch: "47-47",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220117_001",
      date: "2022-01-17 09:35:20",
      value: 6.3,
      result: 39.2,
      batch: "48-48",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20220118_001",
      date: "2022-01-18 10:20:15",
      value: 5.5,
      result: 31.8,
      batch: "49-49",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20220119_001",
      date: "2022-01-19 11:10:30",
      value: 4.7,
      result: 26.9,
      batch: "50-50",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20220120_001",
      date: "2022-01-20 08:45:20",
      value: 5.4,
      result: 30.9,
      batch: "51-51",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220121_001",
      date: "2022-01-21 09:30:15",
      value: 4.2,
      result: 24.5,
      batch: "52-52",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20220122_001",
      date: "2022-01-22 10:15:40",
      value: 6.9,
      result: 46.8,
      batch: "53-53",
      status: 1,
      controlStatus: "警告",
      violatedRules: "1-2s",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20220123_001",
      date: "2022-01-23 11:20:25",
      value: 5.1,
      result: 28.8,
      batch: "54-54",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20220124_001",
      date: "2022-01-24 08:50:30",
      value: 3.3,
      result: 19.2,
      batch: "55-55",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220124_002",
      date: "2022-01-24 14:30:45",
      value: 2.6,
      result: 14.1,
      batch: "55-55",
      status: 0,
      controlStatus: "警告",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: "质控品异常"
    },
    {
      dataId: "qc_20220125_001",
      date: "2022-01-25 09:40:20",
      value: 4.8,
      result: 27.4,
      batch: "56-56",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20220126_001",
      date: "2022-01-26 10:25:15",
      value: 5.6,
      result: 32.3,
      batch: "57-57",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20220127_001",
      date: "2022-01-27 11:15:50",
      value: 4.5,
      result: 25.8,
      batch: "58-58",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220128_001",
      date: "2022-01-28 08:35:40",
      value: 7.8,
      result: 55.6,
      batch: "59-59",
      status: 1,
      controlStatus: "失控",
      violatedRules: "1-3s",
      originalResult: "",
      operator: "张三",
      remark: "试剂过期"
    },
    {
      dataId: "qc_20220129_001",
      date: "2022-01-29 09:20:15",
      value: 5.0,
      result: 28.1,
      batch: "60-60",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20220130_001",
      date: "2022-01-30 10:45:30",
      value: 4.6,
      result: 26.3,
      batch: "61-61",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20220131_001",
      date: "2022-01-31 11:30:20",
      value: 5.8,
      result: 34.2,
      batch: "62-62",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220201_001",
      date: "2022-02-01 08:20:45",
      value: 3.9,
      result: 22.1,
      batch: "63-63",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20220202_001",
      date: "2022-02-02 09:15:30",
      value: 6.4,
      result: 40.5,
      batch: "64-64",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20220203_001",
      date: "2022-02-03 10:40:15",
      value: 4.3,
      result: 24.9,
      batch: "65-65",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20220204_001",
      date: "2022-02-04 11:25:40",
      value: 2.4,
      result: 12.8,
      batch: "66-66",
      status: 1,
      controlStatus: "警告",
      violatedRules: "1-2s",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220205_001",
      date: "2022-02-05 08:50:20",
      value: 5.2,
      result: 29.5,
      batch: "67-67",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20220206_001",
      date: "2022-02-06 09:35:15",
      value: 4.9,
      result: 27.7,
      batch: "68-68",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20220207_001",
      date: "2022-02-07 10:20:30",
      value: 15.2,
      result: 185.3,
      batch: "69-69",
      status: 1,
      controlStatus: "失控",
      violatedRules: "超出极限",
      originalResult: "",
      operator: "王五",
      remark: "极限上限截断测试"
    },
    {
      dataId: "qc_20220208_001",
      date: "2022-02-08 11:15:45",
      value: 5.0,
      result: 28.3,
      batch: "70-70",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220208_002",
      date: "2022-02-08 15:30:20",
      value: 7.1,
      result: 47.9,
      batch: "70-70",
      status: 0,
      controlStatus: "警告",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: "复测舍弃"
    },
    {
      dataId: "qc_20220209_001",
      date: "2022-02-09 08:45:30",
      value: 4.7,
      result: 26.7,
      batch: "71-71",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20220210_001",
      date: "2022-02-10 09:30:15",
      value: 5.5,
      result: 31.5,
      batch: "72-72",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20220211_001",
      date: "2022-02-11 10:15:40",
      value: 3.7,
      result: 21.2,
      batch: "73-73",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "赵六",
      remark: ""
    },
    {
      dataId: "qc_20220212_001",
      date: "2022-02-12 11:20:25",
      value: 6.6,
      result: 43.2,
      batch: "74-74",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20220213_001",
      date: "2022-02-13 08:50:20",
      value: 4.4,
      result: 25.4,
      batch: "75-75",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20220214_001",
      date: "2022-02-14 09:35:15",
      value: 5.3,
      result: 30.3,
      batch: "76-76",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    },
    {
      dataId: "qc_20220215_001",
      date: "2022-02-15 10:20:30",
      value: 0.2,
      result: -68.7,
      batch: "77-77",
      status: 1,
      controlStatus: "失控",
      violatedRules: "超出极限",
      originalResult: "",
      operator: "赵六",
      remark: "极限下限截断测试"
    },
    {
      dataId: "qc_20220216_001",
      date: "2022-02-16 11:15:40",
      value: 5.1,
      result: 28.6,
      batch: "78-78",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "张三",
      remark: ""
    },
    {
      dataId: "qc_20220217_001",
      date: "2022-02-17 08:40:25",
      value: 4.8,
      result: 27.2,
      batch: "79-79",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "李四",
      remark: ""
    },
    {
      dataId: "qc_20220218_001",
      date: "2022-02-18 09:25:50",
      value: 6.1,
      result: 37.8,
      batch: "80-80",
      status: 1,
      controlStatus: "在控",
      violatedRules: "",
      originalResult: "",
      operator: "王五",
      remark: ""
    }
  ]
};

//真实数据
export const realData = {
  qcName: "jyx质控物(勿删)",
  target: 4.617,
  sd: 0.223,
  limitUp: 5.509,
  limitDown: 3.8365,
  targetValueStartDate: null,
  targetValueEndDate: null,
  echartsConfig: {
    xAxisType: "date",
    showDate: false,
    showStatus: false,
    showResult: true,
    showOperator: false,
    showVerticalLine: false,
    showSplitLine: false,
    showLine: true,
    showPoints: true,
    padZero: false,
    hiddenTopLine: true,
    warningColor: "#FF9933",
    outOfControlColor: "#E53935",
    verticalLineColor: "#2E7D32"
  },
  yAxisData: [
    {
      label: "-3SD",
      value: 3.948,
      color: "#ff0000"
    },
    {
      label: "-2SD",
      value: 4.171,
      color: "#ff9900"
    },
    {
      label: "-1SD",
      value: 4.394,
      color: "#666666"
    },
    {
      label: "靶值",
      value: 4.617,
      color: "#00cc00"
    },
    {
      label: "+1SD",
      value: 4.84,
      color: "#666666"
    },
    {
      label: "+2SD",
      value: 5.063,
      color: "#ff9900"
    },
    {
      label: "+3SD",
      value: 5.286,
      color: "#ff0000"
    }
  ],
  markLines: [
    {
      label: "-3SD",
      value: 3.948,
      color: "#ff0000"
    },
    {
      label: "-2SD",
      value: 4.171,
      color: "#ff9900"
    },
    {
      label: "-1SD",
      value: 4.394,
      color: "#666666"
    },
    {
      label: "靶值",
      value: 4.617,
      color: "#00cc00"
    },
    {
      label: "+1SD",
      value: 4.84,
      color: "#666666"
    },
    {
      label: "+2SD",
      value: 5.063,
      color: "#ff9900"
    },
    {
      label: "+3SD",
      value: 5.286,
      color: "#ff0000"
    }
  ],
  qcData: [
    {
      dataId: 62,
      value: 5.02,
      measuredValue: 5.02,
      status: 1,
      qualitativeResult: null,
      date: "2026-01-03",
      batch: "1",
      instrumentTime: [2026, 1, 3, 9, 55],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    },
    {
      dataId: 61,
      value: 4.9,
      measuredValue: 4.9,
      status: 1,
      qualitativeResult: null,
      date: "2026-01-04",
      batch: "2",
      instrumentTime: [2026, 1, 4, 9, 50],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    },
    {
      dataId: 64,
      value: 4.82,
      measuredValue: 4.82,
      status: 1,
      qualitativeResult: null,
      date: "2026-01-05",
      batch: "3",
      instrumentTime: [2026, 1, 5, 9, 45],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    },
    {
      dataId: 56,
      value: 4.75,
      measuredValue: 4.75,
      status: 0,
      qualitativeResult: null,
      date: "2026-01-06",
      batch: "4",
      instrumentTime: [2026, 1, 6, 9, 40],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    },
    {
      dataId: 55,
      value: 4.32,
      measuredValue: 4.32,
      status: 1,
      qualitativeResult: null,
      date: "2026-01-07",
      batch: "5",
      instrumentTime: [2026, 1, 7, 9, 0],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    },
    {
      dataId: 60,
      value: 4.36,
      measuredValue: 4.36,
      status: 1,
      qualitativeResult: null,
      date: "2026-01-08",
      batch: "6",
      instrumentTime: [2026, 1, 8, 9, 5],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    },
    {
      dataId: 66,
      value: 4.41,
      measuredValue: 4.41,
      status: 1,
      qualitativeResult: null,
      date: "2026-01-09",
      batch: "7",
      instrumentTime: [2026, 1, 9, 9, 10],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    },
    {
      dataId: 63,
      value: 4.45,
      measuredValue: 4.45,
      status: 1,
      qualitativeResult: null,
      date: "2026-01-10",
      batch: "8",
      instrumentTime: [2026, 1, 10, 9, 15],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    },
    {
      dataId: 59,
      value: 4.5,
      measuredValue: 4.5,
      status: 1,
      qualitativeResult: null,
      date: "2026-01-11",
      batch: "9",
      instrumentTime: [2026, 1, 11, 9, 20],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    },
    {
      dataId: 57,
      value: 4.56,
      measuredValue: 4.56,
      status: 1,
      qualitativeResult: null,
      date: "2026-01-12",
      batch: "10",
      instrumentTime: [2026, 1, 12, 9, 25],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    },
    {
      dataId: 65,
      value: 4.62,
      measuredValue: 4.62,
      status: 1,
      qualitativeResult: null,
      date: "2026-01-13",
      batch: "11",
      instrumentTime: [2026, 1, 13, 9, 30],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    },
    {
      dataId: 58,
      value: 4.6,
      measuredValue: 4.6,
      status: 1,
      qualitativeResult: null,
      date: "2026-01-14",
      batch: "12",
      instrumentTime: [2026, 1, 14, 9, 35],
      qcStatus: "2",
      qcStatusName: null,
      operator: "系统管理员",
      remark: null,
      instrumentName: "jyx测试仪器(勿动)",
      qcName: "jyx质控物(勿删)",
      batchName: "23",
      itemName: "测试",
      reagentName: null,
      reagentBatchNo: null,
      batchNo: null,
      ruleName: null,
      originalInstrumentResult: null,
      testMethod: null,
      resultUnit: null,
      instQcMatItemPeriodId: 3,
      batchId: 2,
      showSplitLine: false,
      calibratorBatchNo: null,
      calibratorName: null
    }
  ]
};

/**
 * 默认导出
 */
export default {
  customQcData,
  realData
};
