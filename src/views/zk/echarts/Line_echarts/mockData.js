/**
 * 折线图 Mock 数据
 */

/**
 * 通用折线图示例数据
 * 数据结构说明：
 * - 不再使用 xAxisData，X 轴数据从 series.data 中提取
 * - 每个数据点包含 value, date, batch, user 字段
 * - 根据 xAxisType 配置选择显示日期或批次号
 */
export const lineChartData = {
  // 注意：不再使用 xAxisData，X 轴数据从 series.data 中提取
  
  // 折线数据（对象数组格式，包含 value, date, batch, user）
  series: [
    {
      name: '质控物1',
      data: [
        { value: 120, date: '2025-01-01', batch: '1-1', user: '张三' },
        { value: 132, date: '2025-02-01', batch: '1-2', user: '李四' },
        { value: 101, date: '2025-03-01', batch: '1-3', user: '王五' },
        { value: 134, date: '2025-04-01', batch: '1-4', user: '赵六' },
        { value: 90, date: '2025-05-01', batch: '1-5', user: '张三' },
        { value: 230, date: '2025-06-01', batch: '1-6', user: '李四' },
        { value: 210, date: '2025-07-01', batch: '1-7', user: '王五' },
        { value: 182, date: '2025-08-01', batch: '1-8', user: '赵六' },
        { value: 191, date: '2025-09-01', batch: '1-9', user: '张三' },
        { value: 234, date: '2025-10-01', batch: '1-10', user: '李四' },
        { value: 290, date: '2025-11-01', batch: '1-11', user: '王五' },
        { value: 330, date: '2025-12-01', batch: '1-12', user: '赵六' }
      ],
      color: '#5470c6'
    },
    {
      name: '质控物2',
      data: [
        { value: 220, date: '2025-01-01', batch: '2-1', user: '李四' },
        { value: 182, date: '2025-02-01', batch: '2-2', user: '王五' },
        { value: 191, date: '2025-03-01', batch: '2-3', user: '张三' },
        { value: 234, date: '2025-04-01', batch: '2-4', user: '赵六' },
        { value: 290, date: '2025-05-01', batch: '2-5', user: '李四' },
        { value: 330, date: '2025-06-01', batch: '2-6', user: '王五' },
        { value: 310, date: '2025-07-01', batch: '2-7', user: '张三' },
        { value: 201, date: '2025-08-01', batch: '2-8', user: '赵六' },
        { value: 154, date: '2025-09-01', batch: '2-9', user: '李四' },
        { value: 190, date: '2025-10-01', batch: '2-10', user: '王五' },
        { value: 330, date: '2025-11-01', batch: '2-11', user: '张三' },
        { value: 410, date: '2025-12-01', batch: '2-12', user: '赵六' }
      ],
      color: '#91cc75'
    },
    {
      name: '质控物3',
      data: [
        { value: 150, date: '2025-01-01', batch: '3-1', user: '王五' },
        { value: 232, date: '2025-02-01', batch: '3-2', user: '张三' },
        { value: 201, date: '2025-03-01', batch: '3-3', user: '赵六' },
        { value: 154, date: '2025-04-01', batch: '3-4', user: '李四' },
        { value: 190, date: '2025-05-01', batch: '3-5', user: '王五' },
        { value: 330, date: '2025-06-01', batch: '3-6', user: '张三' },
        { value: 410, date: '2025-07-01', batch: '3-7', user: '赵六' },
        { value: 320, date: '2025-08-01', batch: '3-8', user: '李四' },
        { value: 332, date: '2025-09-01', batch: '3-9', user: '王五' },
        { value: 301, date: '2025-10-01', batch: '3-10', user: '张三' },
        { value: 334, date: '2025-11-01', batch: '3-11', user: '赵六' },
        { value: 390, date: '2025-12-01', batch: '3-12', user: '李四' }
      ],
      color: '#fac858'
    }
  ],
  
  // 图表配置
  echartsConfig: {
    xAxisType: 'date',          // X轴显示方式：'date'-日期 | 'batch'-批次号
    showLegend: true,           // 显示图例
    showSplitLine: true,        // 显示分割线
    smooth: true,               // 平滑折线
    showSymbol: true,           // 显示数据点
    showArea: false,            // 显示面积
    showCrossLine: true,        // 十字准星辅助线
    connectNulls: false,        // 连接空数据点
    splitLineColor: '#e0e0e0'   // 分割线颜色
  }
}
