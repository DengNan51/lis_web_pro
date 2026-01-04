/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-29 17:37:04
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-04 12:09:13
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
  qcName: '质控物1',
  target: 4,  // Y 轴上的靶值位置
  sd: 1,      // Y 轴间隔
  
  // 图表配置
  echartsConfig: {
    xAxisType: 'date',           // X轴显示方式：batch-批次, date-日期
    showDate: false,             // 质控点显示--质控日期
    showStatus: false,           // 质控点显示--质控状态
    showResult: true,            // 质控点显示--质控结果（默认勾选）
    showOperator: false,         // 质控点显示--操作者
    showVerticalLine: false,     // 质控点显示--质控竖线（从点到X轴的垂直连线，默认不勾选）
    showSplitLine: true,         // 显示质控实时分割线（默认勾选）
    showLine: true,              // 显示质控图（折线，默认勾选）
    showPoints: true,            // 显示质控点（控制 excludedQcData 叉叉点的显示，默认勾选）
    padZero: false,              // 质控数据精度不够是否补0
    warningColor: '#FF9933',     // 警告线颜色
    outOfControlColor: '#E53935', // 失控线颜色
    verticalLineColor: '#2E7D32' // 质控竖线颜色（深绿色，非必传，默认深绿色实线）
  },
  // Y 轴数据配置（正整数 1-7）
  yAxisData: [
    { label: "-3SD", value: 1, color: "#ff0000" },  // 最底部
    { label: "-2SD", value: 2, color: "#ff9900" },
    { label: "-1SD", value: 3, color: "#666666" },
    { label: "靶值", value: 4, color: "#00cc00" },  // 中间位置
    { label: "+1SD", value: 5, color: "#666666" },
    { label: "+2SD", value: 6, color: "#ff9900" },
    { label: "+3SD", value: 7, color: "#ff0000" }   // 最顶部
  ],
  
  // 水平参考线配置
  markLines: [
    { label: "+3SD", value: 7, color: "#ff0000" },
    { label: "+2SD", value: 6, color: "#ff9900" },
    { label: "+1SD", value: 5, color: "#999999" },
    { label: "靶值", value: 4, color: "#00cc00" },  // 靶值作为绿色参考线
    { label: "-1SD", value: 3, color: "#999999" },
    { label: "-2SD", value: 2, color: "#ff9900" },
    { label: "-3SD", value: 1, color: "#ff0000" }
  ],
  
  // 颜色配置（控制折线段和数据点颜色）
  colors: {
    outOfControl: "#E53935", // 失控区域颜色（红色）- value >= 7 或 value <= 1
    warning: "#FF9933",      // 警告区域颜色（橙色）- value >= 6 或 value <= 2
    normal: "#6CB542",       // 正常区域颜色（绿色）- 其他范围
    target: "#6CB542",       // 靶值线颜色（绿色）
    attention: "#666666"     // 注意线颜色（灰色）
  },
  
  // 质控数据点（值对应 1-7 范围）
  // status 字段说明：
  //   - status !== 0 或不传：正常质控点（圆形标记，参与折线连接）
  //   - status === 0：不显示的质控点（X 标记，不参与折线连接）
  // dataId 字段说明：
  //   - 推荐使用，作为数据的唯一标识
  //   - 避免 date 或 batch 重复时匹配错误
  //   - 排除点可以通过 dataId 精确定位对应的正常点位置
  qcData: [
    {
      dataId: 'qc_20211201_001',       // 数据唯一标识（推荐）
      date: '2021-12-01 08:30:15',  // 日期字段（xAxisType='date'时显示）
      value: 4.0,  // Y 轴数值（1-7 范围）
      result: 22.45,  // 检验结果（实际测量值）
      batch: 1,  // 批次号（xAxisType='batch'时显示）
      status: 1,  // 状态：1=正常点（圆形）
      controlStatus: '在控',  // 失控判定
      violatedRules: '',  // 违反规则
      originalResult: '',  // 原始结果
      operator: '李四',  // 操作者
      remark: ''  // 备注
    },
    {
      dataId: 'qc_20211202_001',
      date: '2021-12-02 14:22:40',
      value: 6.2,
      result: 78.32,
      batch: 2,
      status: 1,  // 正常点
      controlStatus: '警告',
      violatedRules: '1-2s',
      originalResult: '',
      operator: '王五',
      remark: '需注意'
    },
    {
      dataId: 'qc_20211203_001',
      date: '2021-12-03 10:15:30',
      value: 4.3,
      result: 24.18,
      batch: 3,
      status: 1,  // 正常点
      controlStatus: '在控',
      violatedRules: '',
      originalResult: '',
      operator: '张三',
      remark: ''
    },
    {
      dataId: 'qc_20211204_001',
      date: '2021-12-04 20:44:26',
      value: 3.9,
      result: 22.45,
      batch: 4,
      status: 1,  // 正常点
      controlStatus: '在控',
      violatedRules: '',
      originalResult: '',
      operator: '蓝洋',
      remark: ''
    },
    {
      // 排除点示例 1（X 标记）
      // dataId 与 qc_20211204_001 相同，所以会显示在第4个正常点的位置（X=3）
      dataId: 'qc_20211204_001',  // 与第4个正常点的 dataId 相同
      date: '2021-12-04 15:30:20',  // 同一天的另一次检测
      value: 5.8,
      result: 68.50,
      batch: 4,
      status: 0,  // status=0 表示排除点（X 标记，红色）
      operator: '李四',
      remark: '数据异常，不参与统计'
    },
    {
      dataId: 'qc_20211205_001',
      date: '2021-12-05 09:05:18',
      value: 2.1,
      result: 8.67,
      batch: 5,
      status: 1,  // 正常点
      controlStatus: '警告',
      violatedRules: '1-2s',
      originalResult: '',
      operator: '赵六',
      remark: ''
    },
    {
      dataId: 'qc_20211206_001',
      date: '2021-12-06 16:30:52',
      value: 4.5,
      result: 25.90,
      batch: 6,
      status: 1,  // 正常点
      controlStatus: '在控',
      violatedRules: '',
      originalResult: '',
      operator: '李四',
      remark: ''
    },
    {
      // 排除点示例 2（X 标记）
      // dataId 与 qc_20211206_001 相同，所以会显示在第6个正常点的位置（X=5）
      dataId: 'qc_20211206_001',  // 与第6个正常点的 dataId 相同
      date: '2021-12-06 09:15:45',  // 同一天的另一次检测
      value: 2.5,
      result: 12.30,
      batch: 6,
      status: 0,  // status=0 表示排除点（X 标记，红色）
      operator: '王五',
      remark: '重复检测，舍弃数据'
    },
    {
      dataId: 'qc_20211207_001',
      date: '2021-12-07 11:20:40',
      value: 4.1,
      result: 23.06,
      batch: 7,
      status: 1,  // 正常点
      controlStatus: '在控',
      violatedRules: '',
      originalResult: '',
      operator: '王五',
      remark: ''
    },
    {
      dataId: 'qc_20211208_001',
      date: '2021-12-08 13:42:30',
      value: 1.2,
      result: -8.45,
      batch: 8,
      status: 1,  // 正常点
      controlStatus: '失控',
      violatedRules: '1-3s',
      originalResult: '',
      operator: '张三',
      remark: '仪器异常'
    }
  ]
}

/**
 * 默认导出
 */
export default customQcData

