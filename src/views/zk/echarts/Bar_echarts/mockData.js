/**
 * 柱状图 Mock 数据
 * 质控状态统计数据
 */

/**
 * 场景1: 正常数据
 */
export const normalBarData = {
  title: '质控状态统计 - 正常',
  xAxisData: ['仪器一', '仪器二', '仪器三', '仪器四'],
  series: [
    {
      name: '在控',
      data: [120, 150, 180, 200]
    },
    {
      name: '失控',
      data: [5, 3, 2, 1]
    },
    {
      name: '警告',
      data: [10, 8, 6, 4]
    },
    {
      name: '未做质控',
      data: [2, 1, 0, 0]
    },
    {
      name: '无靶值标准差',
      data: [1, 2, 1, 0]
    }
  ]
}

/**
 * 场景2: 异常数据（失控较多）
 */
export const abnormalBarData = {
  title: '质控状态统计 - 异常',
  xAxisData: ['仪器一', '仪器二', '仪器三', '仪器四'],
  series: [
    {
      name: '在控',
      data: [80, 90, 100, 110]
    },
    {
      name: '失控',
      data: [30, 25, 20, 15]
    },
    {
      name: '警告',
      data: [20, 18, 16, 12]
    },
    {
      name: '未做质控',
      data: [5, 4, 3, 2]
    },
    {
      name: '无靶值标准差',
      data: [3, 2, 1, 1]
    }
  ]
}

/**
 * 场景3: 多仪器数据
 */
export const multiDeviceBarData = {
  title: '质控状态统计 - 多仪器',
  xAxisData: ['仪器1', '仪器2', '仪器3', '仪器4', '仪器5', '仪器6', '仪器7', '仪器8'],
  series: [
    {
      name: '在控',
      data: [120, 150, 180, 200, 160, 140, 190, 210]
    },
    {
      name: '失控',
      data: [5, 3, 2, 1, 4, 6, 2, 1]
    },
    {
      name: '警告',
      data: [10, 8, 6, 4, 7, 9, 5, 3]
    },
    {
      name: '未做质控',
      data: [2, 1, 0, 0, 1, 2, 1, 0]
    },
    {
      name: '无靶值标准差',
      data: [1, 2, 1, 0, 1, 1, 0, 1]
    }
  ]
}

/**
 * 场景4: 单仪器月度数据
 */
export const singleDeviceBarData = {
  title: '仪器一 - 月度统计',
  xAxisData: ['1月', '2月', '3月', '4月', '5月', '6月'],
  series: [
    {
      name: '在控',
      data: [120, 135, 150, 165, 180, 195]
    },
    {
      name: '失控',
      data: [5, 4, 3, 2, 2, 1]
    },
    {
      name: '警告',
      data: [10, 9, 8, 6, 5, 4]
    },
    {
      name: '未做质控',
      data: [2, 1, 1, 0, 0, 0]
    },
    {
      name: '无靶值标准差',
      data: [1, 1, 1, 1, 0, 0]
    }
  ]
}

/**
 * 场景5: 简化指标
 */
export const simpleBarData = {
  title: '质控关键指标统计',
  xAxisData: ['仪器一', '仪器二', '仪器三', '仪器四', '仪器五'],
  series: [
    {
      name: '在控',
      data: [145, 168, 192, 215, 178]
    },
    {
      name: '失控',
      data: [8, 5, 3, 2, 6]
    },
    {
      name: '警告',
      data: [12, 10, 8, 5, 9]
    }
  ]
}

/**
 * 默认导出
 */
export default normalBarData

