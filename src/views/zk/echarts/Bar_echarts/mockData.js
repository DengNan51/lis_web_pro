/**
 * 柱状图 Mock 数据
 * 质控状态统计数据
 */

/**
 * 场景1: 正常数据（使用对象数组格式）
 */
export const normalBarData = {
  title: "质控状态统计 - 正常",
  xAxisData: ["仪器一", "仪器二", "仪器三", "仪器四"],
  series: [
    {
      name: "在控",
      // 对象数组格式：可包含额外信息（date, operator, remark）
      data: [
        { value: 120, date: "2025-01", operator: "张三", remark: "运行正常" },
        { value: 150, date: "2025-01", operator: "李四" },
        { value: 180, date: "2025-01", operator: "王五" },
        { value: 200, date: "2025-01", operator: "赵六" }
      ]
    },
    {
      name: "失控",
      data: [
        { value: 5, date: "2025-01", operator: "张三", remark: "已处理" },
        { value: 3, date: "2025-01", operator: "李四" },
        { value: 2, date: "2025-01", operator: "王五" },
        { value: 1, date: "2025-01", operator: "赵六" }
      ]
    },
    {
      name: "警告",
      data: [
        { value: 10, date: "2025-01", operator: "张三" },
        { value: 8, date: "2025-01", operator: "李四" },
        { value: 6, date: "2025-01", operator: "王五" },
        { value: 4, date: "2025-01", operator: "赵六" }
      ]
    },
    {
      name: "未做质控",
      // 简单数组格式（向下兼容）
      data: [2, 1, 0, 0]
    },
    {
      name: "无靶值标准差",
      data: [1, 2, 1, 0]
    }
  ]
};
/**
 * 默认导出
 */
export default normalBarData;
