/**
 * Levey-Jennings 质控图 Mock 数据
 * 包含多种测试场景
 */

/**
 * 场景1: 正常质控数据
 * 所有数据点都在 ±2SD 范围内
 */
export const normalQcData = {
  qcName: '质控物1 - 正常',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 5.101, date: '2024-01-01' },
    { index: 2, value: 5.183, date: '2024-01-02' },
    { index: 3, value: 5.050, date: '2024-01-03' },
    { index: 4, value: 5.200, date: '2024-01-04' },
    { index: 5, value: 5.145, date: '2024-01-05' },
    { index: 6, value: 5.089, date: '2024-01-06' },
    { index: 7, value: 5.156, date: '2024-01-07' },
    { index: 8, value: 5.112, date: '2024-01-08' }
  ]
}

/**
 * 场景2: 包含警告的质控数据
 * 部分数据点在 ±2SD 到 ±3SD 之间
 */
export const warningQcData = {
  qcName: '质控物2 - 警告',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 5.101, date: '2024-01-01' },
    { index: 2, value: 5.654, date: '2024-01-02' }, // 橙色警告
    { index: 3, value: 5.183, date: '2024-01-03' },
    { index: 4, value: 4.950, date: '2024-01-04' },
    { index: 5, value: 4.580, date: '2024-01-05' }, // 橙色警告
    { index: 6, value: 5.200, date: '2024-01-06' },
    { index: 7, value: 5.100, date: '2024-01-07' },
    { index: 8, value: 5.050, date: '2024-01-08' }
  ]
}

/**
 * 场景3: 包含失控的质控数据
 * 部分数据点超出 ±3SD 范围
 */
export const outOfControlQcData = {
  qcName: '质控物3 - 失控',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 5.101, date: '2024-01-01' },
    { index: 2, value: 5.654, date: '2024-01-02' }, // 橙色警告
    { index: 3, value: 5.183, date: '2024-01-03' },
    { index: 4, value: 4.950, date: '2024-01-04' },
    { index: 5, value: 4.580, date: '2024-01-05' }, // 橙色警告
    { index: 6, value: 5.200, date: '2024-01-06' },
    { index: 7, value: 6.900, date: '2024-01-07' }, // 红色失控
    { index: 8, value: 5.050, date: '2024-01-08' }
  ]
}

/**
 * 场景4: 趋势上升（漂移）
 * 数据呈现持续上升趋势
 */
export const trendUpQcData = {
  qcName: '质控物4 - 趋势上升',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 4.950, date: '2024-01-01' },
    { index: 2, value: 5.000, date: '2024-01-02' },
    { index: 3, value: 5.080, date: '2024-01-03' },
    { index: 4, value: 5.150, date: '2024-01-04' },
    { index: 5, value: 5.220, date: '2024-01-05' },
    { index: 6, value: 5.300, date: '2024-01-06' },
    { index: 7, value: 5.400, date: '2024-01-07' },
    { index: 8, value: 5.520, date: '2024-01-08' }
  ]
}

/**
 * 场景5: 趋势下降（漂移）
 * 数据呈现持续下降趋势
 */
export const trendDownQcData = {
  qcName: '质控物5 - 趋势下降',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 5.300, date: '2024-01-01' },
    { index: 2, value: 5.250, date: '2024-01-02' },
    { index: 3, value: 5.180, date: '2024-01-03' },
    { index: 4, value: 5.100, date: '2024-01-04' },
    { index: 5, value: 5.020, date: '2024-01-05' },
    { index: 6, value: 4.950, date: '2024-01-06' },
    { index: 7, value: 4.850, date: '2024-01-07' },
    { index: 8, value: 4.750, date: '2024-01-08' }
  ]
}

/**
 * 场景6: 精密度差（波动大）
 * 数据在较大范围内波动
 */
export const highVariabilityQcData = {
  qcName: '质控物6 - 精密度差',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 5.450, date: '2024-01-01' },
    { index: 2, value: 4.800, date: '2024-01-02' },
    { index: 3, value: 5.350, date: '2024-01-03' },
    { index: 4, value: 4.900, date: '2024-01-04' },
    { index: 5, value: 5.400, date: '2024-01-05' },
    { index: 6, value: 4.850, date: '2024-01-06' },
    { index: 7, value: 4.606, date: '2024-01-07' },
    { index: 8, value: 4.950, date: '2024-01-08' }
  ]
}

/**
 * 场景7: 极端值（突变）
 * 某个点突然出现极端值
 */
export const spikeQcData = {
  qcName: '质控物7 - 极端值',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 5.101, date: '2024-01-01' },
    { index: 2, value: 5.145, date: '2024-01-02' },
    { index: 3, value: 5.089, date: '2024-01-03' },
    { index: 4, value: 6.950, date: '2024-01-04' }, // 极端值
    { index: 5, value: 5.120, date: '2024-01-05' },
    { index: 6, value: 5.156, date: '2024-01-06' },
    { index: 7, value: 5.098, date: '2024-01-07' },
    { index: 8, value: 5.112, date: '2024-01-08' }
  ]
}

/**
 * 场景8: 多项目质控对比数据
 * 不同靶值和SD的质控物
 */
export const multiProjectQcData = [
  {
    qcName: '葡萄糖 - 水平1',
    target: 3.45,
    sd: 0.12,
    qcData: [
      { index: 1, value: 3.42, date: '2024-01-01' },
      { index: 2, value: 3.51, date: '2024-01-02' },
      { index: 3, value: 3.38, date: '2024-01-03' },
      { index: 4, value: 3.47, date: '2024-01-04' },
      { index: 5, value: 3.44, date: '2024-01-05' }
    ]
  },
  {
    qcName: '葡萄糖 - 水平2',
    target: 15.67,
    sd: 0.45,
    qcData: [
      { index: 1, value: 15.65, date: '2024-01-01' },
      { index: 2, value: 15.82, date: '2024-01-02' },
      { index: 3, value: 15.43, date: '2024-01-03' },
      { index: 4, value: 15.71, date: '2024-01-04' },
      { index: 5, value: 15.58, date: '2024-01-05' }
    ]
  }
]

/**
 * 场景9: 极端数据范围（测试Y轴自适应）
 * 数据范围远超±3SD
 */
export const extremeRangeQcData = {
  qcName: '质控物8 - 极端范围',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 5.101, date: '2024-01-01' },
    { index: 2, value: 8.500, date: '2024-01-02' }, // 远超+3SD
    { index: 3, value: 5.183, date: '2024-01-03' },
    { index: 4, value: 2.100, date: '2024-01-04' }, // 远低于-3SD
    { index: 5, value: 5.120, date: '2024-01-05' }
  ]
}

/**
 * 场景10: 数据范围很小（测试Y轴自适应）
 * 所有数据都在±1SD以内
 */
export const narrowRangeQcData = {
  qcName: '质控物9 - 窄范围',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 5.101, date: '2024-01-01' },
    { index: 2, value: 5.145, date: '2024-01-02' },
    { index: 3, value: 5.089, date: '2024-01-03' },
    { index: 4, value: 5.156, date: '2024-01-04' },
    { index: 5, value: 5.112, date: '2024-01-05' }
  ]
}

/**
 * 场景11: 自定义颜色
 * 使用标准规则但自定义颜色
 */
export const customRulesQcData = {
  qcName: '质控物10 - 自定义颜色',
  target: 5.12,
  sd: 0.256,
  // 使用标准规则：±3SD、±2SD、±1SD
  rules: {
    outOfControl: {
      upper: 3,    // ±3SD 为失控
      lower: -3,
      enabled: true
    },
    warning: {
      upper: 2,    // ±2SD 为警告
      lower: -2,
      enabled: true
    },
    attention: {
      upper: 1,    // ±1SD 为注意
      lower: -1,
      enabled: true
    }
  },
  // 自定义颜色（使用深色系）
  colors: {
    outOfControl: '#D32F2F',  // 深红色
    warning: '#FFA000',       // 琥珀色
    normal: '#388E3C',        // 深绿色
    target: '#388E3C',        // 深绿色
    attention: '#757575'      // 灰色
  },
  qcData: [
    { index: 1, value: 5.101, date: '2024-01-01' },   // 正常（±1SD内）
    { index: 2, value: 5.654, date: '2024-01-02' },   // 警告（+2SD ~ +3SD）
    { index: 3, value: 5.183, date: '2024-01-03' },   // 正常（±1SD内）
    { index: 4, value: 4.950, date: '2024-01-04' },   // 正常（±1SD内）
    { index: 5, value: 4.580, date: '2024-01-05' },   // 警告（-2SD ~ -3SD）
    { index: 6, value: 5.200, date: '2024-01-06' },   // 正常（±1SD内）
    { index: 7, value: 5.889, date: '2024-01-07' },   // 失控（>= +3SD，边界值5.888）
    { index: 8, value: 4.351, date: '2024-01-08' }    // 失控（<= -3SD，边界值4.352）
  ]
}

/**
 * 默认导出：当前使用的数据
 */
export default outOfControlQcData

