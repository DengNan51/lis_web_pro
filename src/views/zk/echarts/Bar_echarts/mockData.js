/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-04 15:07:30
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-09 16:22:00
 * @FilePath: \lis_web\src\views\zk\echarts\Bar_echarts\mockData.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * 柱状图 Mock 数据
 * 质控状态统计数据
 */

/**
 * 场景1: 正常数据（使用对象数组格式）
 */
export const normalBarData = {
  title: "质控状态统计 - 正常",
  xAxisData: ["仪器一", "仪器二", "仪器三", "仪器四", "仪器五"], // X轴数据（实际会从 series 中提取）
  series: [
    {
      name: "仪器一",
      yqId: "1",
      // 对象数组格式：可包含额外信息（date, operator, remark）
      data: [
        { lebel: "在控", value: 7, date: "2025-01", operator: "张三", remark: "运行正常" },
        { lebel: "警告", value: 6, date: "2025-01", operator: "王五" },
        { lebel: "失控", value: 4, date: "2025-01", operator: "李四" },
        { lebel: "未做质控", value: 9, date: "2025-01", operator: "赵六" },
        { lebel: "无靶值标准差", value: 3, date: "2025-01", operator: "赵六" }
      ]
    },
    {
      name: "仪器二",
      yqId: "2",
      data: [
        { lebel: "在控", value: 5, date: "2025-01", operator: "张三", remark: "已处理" },
        { lebel: "警告", value: 2, date: "2025-01", operator: "王五" },
        { lebel: "失控", value: 3, date: "2025-01", operator: "李四" },
        { lebel: "未做质控", value: 1, date: "2025-01", operator: "赵六" },
        { lebel: "无靶值标准差", value: 1, date: "2025-01", operator: "赵六" }
      ]
    },
    {
      name: "仪器三",
      yqId: "3",
      data: [
        { lebel: "在控", value: 10, date: "2025-01", operator: "张三" },
        { lebel: "警告", value: 6, date: "2025-01", operator: "王五" },
        { lebel: "失控", value: 8, date: "2025-01", operator: "李四" },
        { lebel: "未做质控", value: 4, date: "2025-01", operator: "赵六" },
        { lebel: "无靶值标准差", value: 1, date: "2025-01", operator: "赵六" }
      ]
    },
    {
      name: "仪器四",
      yqId: "4",
      data: [
        { lebel: "在控", value: 10, date: "2025-01", operator: "张三" },
        { lebel: "警告", value: 6, date: "2025-01", operator: "王五" },
        { lebel: "失控", value: 8, date: "2025-01", operator: "李四" },
        { lebel: "未做质控", value: 4, date: "2025-01", operator: "赵六" },
        { lebel: "无靶值标准差", value: 1, date: "2025-01", operator: "赵六" }
      ]
    },
    {
      name: "仪器五",
      yqId: "5",
      data: [
        { lebel: "在控", value: 10, date: "2025-01", operator: "张三" },
        { lebel: "警告", value: 6, date: "2025-01", operator: "王五" },
        { lebel: "失控", value: 8, date: "2025-01", operator: "李四" },
        { lebel: "未做质控", value: 4, date: "2025-01", operator: "赵六" },
        { lebel: "无靶值标准差", value: 1, date: "2025-01", operator: "赵六" }
      ]
    }
  ]
};
/**
 * 默认导出
 */
export default normalBarData;
