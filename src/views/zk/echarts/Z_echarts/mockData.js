/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-04 15:07:30
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-04 17:23:35
 * @FilePath: \lis_web\src\views\zk\echarts\Z_echarts\mockData.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * Z值质控图 Mock 数据
 * 使用外部传入的 Y 轴数据和水平参考线
 */

/**
 * Z值质控图示例数据
 * 数据结构说明：
 * - 不再使用 xAxisData，X 轴数据从 series.data 中提取
 * - 每个数据点包含 date 和 batch 字段
 * - 根据 xAxisType 配置选择显示日期或批次号
 */
export const zChartData = {
  // Y 轴数据配置（正整数 1-7）
  yAxisData: [
    { label: '-3SD', value: 1, color: '#ff0000' },
    { label: '-2SD', value: 2, color: '#ff9900' },
    { label: '-1SD', value: 3, color: '#666666' },
    { label: '靶值', value: 4, color: '#00cc00' },
    { label: '+1SD', value: 5, color: '#666666' },
    { label: '+2SD', value: 6, color: '#ff9900' },
    { label: '+3SD', value: 7, color: '#ff0000' }
  ],
  
  // 水平参考线配置
  markLines: [
    { label: '+3SD', value: 7, color: '#ff0000' },
    { label: '+2SD', value: 6, color: '#ff9900' },
    { label: '+1SD', value: 5, color: '#999999' },
    { label: '靶值', value: 4, color: '#00cc00' },
    { label: '-1SD', value: 3, color: '#999999' },
    { label: '-2SD', value: 2, color: '#ff9900' },
    { label: '-3SD', value: 1, color: '#ff0000' }
  ],
  
  // 折线数据（对象数组格式，包含 date 和 batch）
  series: [
    {
      name: '质控物1',
      data: [
        { value: 2, date: '2025-01-01', batch: 1, name: '张三', status: '在控' },
        { value: 3.5, date: '2025-01-02', batch: 2, name: '李四', status: '在控' },
        { value: 5, date: '2025-01-03', batch: 3, name: '王五', status: '警告' },
        { value: 4.2, date: '2025-01-05', batch: 5, name: '赵六', status: '在控' },
        { value: 3, date: '2025-01-06', batch: 6, name: '蓝洋', status: '在控' },
        { value: 2.8, date: '2025-01-07', batch: 7, name: '李四', status: '在控' },
        { value: 4, date: '2025-01-08', batch: 8, name: '王五', status: '在控' },
        { value: 6, date: '2025-01-09', batch: 9, name: '张三', status: '警告' },
        { value: 4.5, date: '2025-01-10', batch: 10, name: '李四', status: '在控' },
        { value: 3.2, date: '2025-01-11', batch: 11, name: '王五', status: '在控' }
      ],
      color: '#333333'
      // symbol: 自动分配为 'circle'（第0个）
    },
    {
      name: '质控物2',
      data: [
        { value: 3, date: '2025-01-01', batch: 1, name: '李四', status: '在控' },
        { value: 4, date: '2025-01-02', batch: 2, name: '王五', status: '在控' },
        { value: 4.5, date: '2025-01-03', batch: 3, name: '张三', status: '在控' },
        { value: 5, date: '2025-01-05', batch: 5, name: '赵六', status: '警告' },
        { value: 4, date: '2025-01-06', batch: 6, name: '蓝洋', status: '在控' },
        { value: 3.8, date: '2025-01-07', batch: 7, name: '王五', status: '在控' },
        { value: 4.2, date: '2025-01-08', batch: 8, name: '周九', status: '在控' },
        { value: 5.2, date: '2025-01-09', batch: 9, name: '吴十', status: '警告' },
        { value: 4, date: '2025-01-10', batch: 10, name: '钱七', status: '在控' },
        { value: 3.5, date: '2025-01-11', batch: 11, name: '孙八', status: '在控' }
      ],
      color: '#0066cc'
      // symbol: 自动分配为 'triangle'（第1个）
    }
  ],
  
  // 图表配置（使用 LJ 质控图配置项）
  echartsConfig: {
    xAxisType: 'date',            // X轴显示方式：'date'-日期 | 'batch'-批次号
    showSplitLine: false,         // 显示分割线（默认false，因为有参考线）
    showLine: true,               // 显示折线
    showSymbol: true,             // 显示数据点
    connectNulls: false,          // 连接空数据点
    showVerticalLine: false,      // 质控竖线（从点到X轴的垂直连线，默认不勾选）
    verticalLineColor: '#2E7D32'  // 质控竖线颜色（深绿色，非必传）
    // 注意：Z图固定使用折线（不使用平滑曲线）
  }
}
