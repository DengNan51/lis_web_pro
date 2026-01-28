/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-04 15:07:30
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-16 14:21:18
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
    { label: '-3SD', value: 2, color: '#ff0000' },
    { label: '-2SD', value: 3, color: '#ff9900' },
    { label: '-1SD', value: 4, color: '#666666', hidden: false }, // hidden为false，显示
    { label: '靶值', value: 5, color: '#00cc00' },
    { label: '+1SD', value: 6, color: '#666666', hidden: false }, // hidden为false，显示
    { label: '+2SD', value: 7, color: '#ff9900' },
    { label: '+3SD', value: 8, color: '#ff0000' }
    // 注：极限值会自动显示在Y轴上，不需要在yAxisData中定义
  ],
  
  // 水平参考线配置
  markLines: [
    { label: '+3SD', value: 8, color: '#ff0000' },
    { label: '+2SD', value: 7, color: '#ff9900' },
    { label: '+1SD', value: 6, color: '#999999', hidden: false }, // hidden为false，显示线
    { label: '靶值', value: 5, color: '#00cc00' },
    { label: '-1SD', value: 4, color: '#999999', hidden: false }, // hidden为false，显示线
    { label: '-2SD', value: 3, color: '#ff9900' },
    { label: '-3SD', value: 2, color: '#ff0000' }
    // 注：极限值线会自动添加，不需要在markLines中定义
  ],
  
  // 折线数据（对象数组格式，包含 date 和 batch）- 80条数据
  series: [
    {
      name: '质控物1',
      data: [
        { dataId:"2025-01-01_1-1", value: 4.0, date: '2025-01-01 08:30:15', batch: '1-1', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-01-02_2-2", value: 20, date: '2025-01-02 09:10:20', batch: '2-2', status: 0, name: '李四', controlStatus: '在控', showSplitLine: true },
        { dataId:"2025-01-03_3-3", value: 4.3, date: '2025-01-03 10:15:30', batch: '3-3', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-01-04_4-4", value: 3.9, date: '2025-01-04 11:20:40', batch: '4-4', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-01-05_5-5", value: 5.1, date: '2025-01-05 13:42:30', batch: '5-5', status: 0, name: '蓝洋', controlStatus: '警告' },
        { dataId:"2025-01-06_6-6", value: 4.5, date: '2025-01-06 14:30:52', batch: '6-6', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-01-07_7-7", value: 20, date: '2025-01-07 15:20:40', batch: '7-7', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-01-08_8-8", value: 40, date: '2025-01-08 16:10:25', batch: '8-8', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-01-09_9-9", value: 5.5, date: '2025-01-09 08:15:30', batch: '9-9', status: 0, name: '赵六', controlStatus: '警告' },
        { dataId:"2025-01-10_10-10", value: 4.0, date: '2025-01-10 09:25:40', batch: '10-10', status: 1, name: '蓝洋', controlStatus: '在控', showSplitLine: true },
        { dataId:"2025-01-11_11-11", value: 3.5, date: '2025-01-11 10:30:50', batch: '11-11', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-01-12_12-12", value: 50, date: '2025-01-12 11:35:20', batch: '12-12', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-01-13_13-13", value: 3.2, date: '2025-01-13 13:40:30', batch: '13-13', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-01-14_14-14", value: 4.6, date: '2025-01-14 14:45:15', batch: '14-14', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-01-15_15-15", value: 5.3, date: '2025-01-15 15:50:25', batch: '15-15', status: 0, name: '蓝洋', controlStatus: '警告' },
        { dataId:"2025-01-16_16-16", value: 4.1, date: '2025-01-16 16:55:35', batch: '16-16', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-01-17_17-17", value: 3.9, date: '2025-01-17 08:20:45', batch: '17-17', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-01-18_18-18", value: 4.4, date: '2025-01-18 09:30:55', batch: '18-18', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-01-19_19-19", value: 2.8, date: '2025-01-19 10:40:05', batch: '19-19', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-01-20_20-20", value: 4.7, date: '2025-01-20 11:50:15', batch: '20-20', status: 1, name: '蓝洋', controlStatus: '在控', showSplitLine: true },
        { dataId:"2025-01-21_21-21", value: 5.8, date: '2025-01-21 13:15:25', batch: '21-21', status: 0, name: '张三', controlStatus: '警告' },
        { dataId:"2025-01-22_22-22", value: 4.3, date: '2025-01-22 14:25:35', batch: '22-22', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-01-23_23-23", value: 3.6, date: '2025-01-23 15:35:45', batch: '23-23', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-01-24_24-24", value: 4.9, date: '2025-01-24 16:45:55', batch: '24-24', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-01-25_25-25", value: 2.5, date: '2025-01-25 08:10:05', batch: '25-25', status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-01-26_26-26",value: 4.2, date: '2025-01-26 09:20:15', batch: '26-26',status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-01-27_27-27",value: 5.4, date: '2025-01-27 10:30:25', batch: '27-27',status: 0, name: '李四', controlStatus: '警告' },
        { dataId:"2025-01-28_28-28",value: 3.8, date: '2025-01-28 11:40:35', batch: '28-28',status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-01-29_29-29",value: 4.5, date: '2025-01-29 13:50:45', batch: '29-29',status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-01-30_30-30",value: 3.3, date: '2025-01-30 14:15:55', batch: '30-30',status: 1, name: '蓝洋', controlStatus: '在控', showSplitLine: true },
        { dataId:"2025-01-31_31-31",value: 4.8, date: '2025-01-31 15:25:05', batch: '31-31',status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-02-01_32-32",value: 6.2, date: '2025-02-01 16:35:15', batch: '32-32',status: 0, name: '李四', controlStatus: '警告' },
        { dataId:"2025-02-02_33-33",value: 4.0, date: '2025-02-02 08:45:25', batch: '33-33',status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-02-03_34-34",value: 3.7, date: '2025-02-03 09:55:35', batch: '34-34',status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-02-04_35-35",value: 4.6, date: '2025-02-04 10:20:45', batch: '35-35',status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-02-05_36-36",value: 5.0, date: '2025-02-05 11:30:55', batch: '36-36',status: 0, name: '张三', controlStatus: '警告' },
        { dataId:"2025-02-06_37-37",value: 4.3, date: '2025-02-06 13:41:05', batch: '37-37',status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-02-07_38-38",value: 3.5, date: '2025-02-07 14:51:15', batch: '38-38',status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-02-08_39-39",value: 4.9, date: '2025-02-08 15:16:25', batch: '39-39',status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-02-09_40-40",value: 7.5, date: '2025-02-09 16:26:35', batch: '40-40',status: 0, name: '蓝洋', controlStatus: '失控', remark: '超出极限最高值，会被截断到 6.5' },
        { dataId:"2025-02-10_41-41",value: 4.1, date: '2025-02-10 08:36:45', batch: '41-41',status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-02-11_42-42",value: 3.9, date: '2025-02-11 09:46:55', batch: '42-42',status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-02-12_43-43",value: 4.7, date: '2025-02-12 10:57:05', batch: '43-43',status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-02-13_44-44",value: 5.6, date: '2025-02-13 11:22:15', batch: '44-44',status: 0, name: '赵六', controlStatus: '警告' },
        { dataId:"2025-02-14_45-45",value: 4.4, date: '2025-02-14 13:32:25', batch: '45-45',status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-02-15_46-46",value: 3.2, date: '2025-02-15 14:42:35', batch: '46-46',status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-02-16_47-47",value: 4.8, date: '2025-02-16 15:52:45', batch: '47-47',status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-02-17_48-48",value: 5.2, date: '2025-02-17 16:17:55', batch: '48-48',status: 0, name: '王五', controlStatus: '警告' },
        { dataId:"2025-02-18_49-49",value: 4.0, date: '2025-02-18 08:28:05', batch: '49-49',status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-02-19_50-50",value: 0.5, date: '2025-02-19 09:38:15', batch: '50-50',status: 0, name: '蓝洋', controlStatus: '失控', remark: '超出极限最低值，会被截断到 1.5' },
        { dataId:"2025-02-20_51-51",value: 4.5, date: '2025-02-20 10:48:25', batch: '51-51',status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-02-21_52-52",value: 3.8, date: '2025-02-21 11:58:35', batch: '52-52',status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-02-22_53-53",value: 4.3, date: '2025-02-22 13:08:45', batch: '53-53',status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-02-23_54-54",value: 5.9, date: '2025-02-23 14:18:55', batch: '54-54',status: 0, name: '赵六', controlStatus: '警告' },
        { dataId:"2025-02-24_55-55",value: 4.6, date: '2025-02-24 15:29:05', batch: '55-55',status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-02-25_56-56",value: 3.4, date: '2025-02-25 16:39:15', batch: '56-56',status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-02-26_57-57",value: 4.9, date: '2025-02-26 08:49:25', batch: '57-57',status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-02-27_58-58",value: 2.9, date: '2025-02-27 09:59:35', batch: '58-58',status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-02-28_59-59",value: 4.2, date: '2025-02-28 10:14:45', batch: '59-59',status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-03-01_60-60",value: 5.5, date: '2025-03-01 11:24:55', batch: '60-60',status: 0, name: '蓝洋', controlStatus: '警告' },
        { dataId:"2025-03-02_61-61",value: 4.0, date: '2025-03-02 13:35:05', batch: '61-61',status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-03-03_62-62",value: 3.7, date: '2025-03-03 14:45:15', batch: '62-62',status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-03-04_63-63",value: 4.8, date: '2025-03-04 15:55:25', batch: '63-63',status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-03-05_64-64",value: 6.0, date: '2025-03-05 16:20:35', batch: '64-64',status: 0, name: '赵六', controlStatus: '警告' },
        { dataId:"2025-03-06_65-65",value: 4.4, date: '2025-03-06 08:30:45', batch: '65-65',status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-03-07_66-66",value: 3.6, date: '2025-03-07 09:40:55', batch: '66-66',status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-03-08_67-67",value: 4.7, date: '2025-03-08 10:51:05', batch: '67-67',status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-03-09_68-68",value: 5.3, date: '2025-03-09 11:16:15', batch: '68-68',status: 0, name: '王五', controlStatus: '警告' },
        { dataId:"2025-03-10_69-69",value: 4.1, date: '2025-03-10 13:26:25', batch: '69-69',status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-03-11_70-70",value: 3.9, date: '2025-03-11 14:36:35', batch: '70-70',status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-03-12_71-71",value: 4.5, date: '2025-03-12 15:46:45', batch: '71-71',status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-03-13_72-72",value: 2.7, date: '2025-03-13 16:56:55', batch: '72-72',status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-03-14_73-73",value: 4.3, date: '2025-03-14 08:22:05', batch: '73-73',status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-03-15_74-74",value: 5.7, date: '2025-03-15 09:32:15', batch: '74-74',status: 0, name: '赵六', controlStatus: '警告' },
        { dataId:"2025-03-16_75-75",value: 4.0, date: '2025-03-16 10:42:25', batch: '75-75',status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-03-17_76-76",value: 3.8, date: '2025-03-17 11:52:35', batch: '76-76',status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-03-18_77-77",value: 4.6, date: '2025-03-18 13:17:45', batch: '77-77',status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-03-19_78-78",value: 5.1, date: '2025-03-19 14:27:55', batch: '78-78',status: 0, name: '王五', controlStatus: '警告' },
        { dataId:"2025-03-20_79-79",value: 4.2, date: '2025-03-20 15:38:05', batch: '79-79',status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-03-21_80-80",value: 3.5, date: '2025-03-21 16:48:15', batch: '80-80',status: 1, name: '蓝洋', controlStatus: '在控' }
      ],
      color: '#333333'
      // symbol: 自动分配为 'circle'（第0个）
    },
    {
      name: '质控物2',
      data: [
        { dataId:"2025-04-01_1-1", value: 18.5, date: '2025-04-01 08:30:15', batch: '1-1', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-04-02_2-2", value: 22.3, date: '2025-04-02 09:10:20', batch: '2-2', status: 0, name: '李四', controlStatus: '在控', showSplitLine: true },
        { dataId:"2025-04-03_3-3", value: 17.8, date: '2025-04-03 10:15:30', batch: '3-3', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-04-04_4-4", value: 16.9, date: '2025-04-04 11:20:40', batch: '4-4', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-04-05_5-5", value: 24.8, date: '2025-04-05 13:42:30', batch: '5-5', status: 0, name: '蓝洋', controlStatus: '警告' },
        { dataId:"2025-04-06_6-6", value: 19.2, date: '2025-04-06 14:30:52', batch: '6-6', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-04-07_7-7", value: 17.5, date: '2025-04-07 15:20:40', batch: '7-7', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-04-08_8-8", value: 20.6, date: '2025-04-08 16:10:25', batch: '8-8', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-04-09_9-9", value: 23.5, date: '2025-04-09 08:15:30', batch: '9-9', status: 0, name: '赵六', controlStatus: '警告' },
        { dataId:"2025-04-10_10-10", value: 18.0, date: '2025-04-10 09:25:40', batch: '10-10', status: 1, name: '蓝洋', controlStatus: '在控', showSplitLine: true },
        { dataId:"2025-04-11_11-11", value: 16.5, date: '2025-04-11 10:30:50', batch: '11-11', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-04-12_12-12", value: 21.3, date: '2025-04-12 11:35:20', batch: '12-12', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-04-13_13-13", value: 15.8, date: '2025-04-13 13:40:30', batch: '13-13', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-04-14_14-14", value: 19.6, date: '2025-04-14 14:45:15', batch: '14-14', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-04-15_15-15", value: 24.1, date: '2025-04-15 15:50:25', batch: '15-15', status: 0, name: '蓝洋', controlStatus: '警告' },
        { dataId:"2025-04-16_16-16", value: 17.9, date: '2025-04-16 16:55:35', batch: '16-16', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-04-17_17-17", value: 16.7, date: '2025-04-17 08:20:45', batch: '17-17', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-04-18_18-18", value: 18.4, date: '2025-04-18 09:30:55', batch: '18-18', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-04-19_19-19", value: 14.2, date: '2025-04-19 10:40:05', batch: '19-19', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-04-20_20-20", value: 20.1, date: '2025-04-20 11:50:15', batch: '20-20', status: 1, name: '蓝洋', controlStatus: '在控', showSplitLine: true },
        { dataId:"2025-04-21_21-21", value: 25.3, date: '2025-04-21 13:15:25', batch: '21-21', status: 0, name: '张三', controlStatus: '警告' },
        { dataId:"2025-04-22_22-22", value: 18.3, date: '2025-04-22 14:25:35', batch: '22-22', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-04-23_23-23", value: 16.2, date: '2025-04-23 15:35:45', batch: '23-23', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-04-24_24-24", value: 19.8, date: '2025-04-24 16:45:55', batch: '24-24', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-04-25_25-25", value: 13.5, date: '2025-04-25 08:10:05', batch: '25-25', status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-04-26_26-26", value: 17.6, date: '2025-04-26 09:20:15', batch: '26-26', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-04-27_27-27", value: 23.7, date: '2025-04-27 10:30:25', batch: '27-27', status: 0, name: '李四', controlStatus: '警告' },
        { dataId:"2025-04-28_28-28", value: 16.4, date: '2025-04-28 11:40:35', batch: '28-28', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-04-29_29-29", value: 19.5, date: '2025-04-29 13:50:45', batch: '29-29', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-04-30_30-30", value: 15.3, date: '2025-04-30 14:15:55', batch: '30-30', status: 1, name: '蓝洋', controlStatus: '在控', showSplitLine: true },
        { dataId:"2025-05-01_31-31", value: 20.4, date: '2025-05-01 15:25:05', batch: '31-31', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-05-02_32-32", value: 26.8, date: '2025-05-02 16:35:15', batch: '32-32', status: 0, name: '李四', controlStatus: '警告' },
        { dataId:"2025-05-03_33-33", value: 18.0, date: '2025-05-03 08:45:25', batch: '33-33', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-05-04_34-34", value: 16.8, date: '2025-05-04 09:55:35', batch: '34-34', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-05-05_35-35", value: 19.3, date: '2025-05-05 10:20:45', batch: '35-35', status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-05-06_36-36", value: 24.5, date: '2025-05-06 11:30:55', batch: '36-36', status: 0, name: '张三', controlStatus: '警告' },
        { dataId:"2025-05-07_37-37", value: 18.1, date: '2025-05-07 13:41:05', batch: '37-37', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-05-08_38-38", value: 15.9, date: '2025-05-08 14:51:15', batch: '38-38', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-05-09_39-39", value: 20.7, date: '2025-05-09 15:16:25', batch: '39-39', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-05-10_40-40", value: 35.2, date: '2025-05-10 16:26:35', batch: '40-40', status: 0, name: '蓝洋', controlStatus: '失控', remark: '数值偏高' },
        { dataId:"2025-05-11_41-41", value: 17.7, date: '2025-05-11 08:36:45', batch: '41-41', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-05-12_42-42", value: 16.6, date: '2025-05-12 09:46:55', batch: '42-42', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-05-13_43-43", value: 19.9, date: '2025-05-13 10:57:05', batch: '43-43', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-05-14_44-44", value: 24.2, date: '2025-05-14 11:22:15', batch: '44-44', status: 0, name: '赵六', controlStatus: '警告' },
        { dataId:"2025-05-15_45-45", value: 18.6, date: '2025-05-15 13:32:25', batch: '45-45', status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-05-16_46-46", value: 14.8, date: '2025-05-16 14:42:35', batch: '46-46', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-05-17_47-47", value: 20.2, date: '2025-05-17 15:52:45', batch: '47-47', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-05-18_48-48", value: 23.9, date: '2025-05-18 16:17:55', batch: '48-48', status: 0, name: '王五', controlStatus: '警告' },
        { dataId:"2025-05-19_49-49", value: 17.4, date: '2025-05-19 08:28:05', batch: '49-49', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-05-20_50-50", value: 8.5, date: '2025-05-20 09:38:15', batch: '50-50', status: 0, name: '蓝洋', controlStatus: '失控', remark: '数值偏低' },
        { dataId:"2025-05-21_51-51", value: 19.1, date: '2025-05-21 10:48:25', batch: '51-51', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-05-22_52-52", value: 16.3, date: '2025-05-22 11:58:35', batch: '52-52', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-05-23_53-53", value: 18.2, date: '2025-05-23 13:08:45', batch: '53-53', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-05-24_54-54", value: 25.6, date: '2025-05-24 14:18:55', batch: '54-54', status: 0, name: '赵六', controlStatus: '警告' },
        { dataId:"2025-05-25_55-55", value: 19.7, date: '2025-05-25 15:29:05', batch: '55-55', status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-05-26_56-56", value: 15.6, date: '2025-05-26 16:39:15', batch: '56-56', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-05-27_57-57", value: 20.8, date: '2025-05-27 08:49:25', batch: '57-57', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-05-28_58-58", value: 14.1, date: '2025-05-28 09:59:35', batch: '58-58', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-05-29_59-59", value: 17.3, date: '2025-05-29 10:14:45', batch: '59-59', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-05-30_60-60", value: 24.3, date: '2025-05-30 11:24:55', batch: '60-60', status: 0, name: '蓝洋', controlStatus: '警告' },
        { dataId:"2025-05-31_61-61", value: 18.5, date: '2025-05-31 13:35:05', batch: '61-61', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-06-01_62-62", value: 16.1, date: '2025-06-01 14:45:15', batch: '62-62', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-06-02_63-63", value: 19.4, date: '2025-06-02 15:55:25', batch: '63-63', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-06-03_64-64", value: 26.5, date: '2025-06-03 16:20:35', batch: '64-64', status: 0, name: '赵六', controlStatus: '警告' },
        { dataId:"2025-06-04_65-65", value: 18.8, date: '2025-06-04 08:30:45', batch: '65-65', status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-06-05_66-66", value: 15.4, date: '2025-06-05 09:40:55', batch: '66-66', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-06-06_67-67", value: 20.3, date: '2025-06-06 10:51:05', batch: '67-67', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-06-07_68-68", value: 23.4, date: '2025-06-07 11:16:15', batch: '68-68', status: 0, name: '王五', controlStatus: '警告' },
        { dataId:"2025-06-08_69-69", value: 17.2, date: '2025-06-08 13:26:25', batch: '69-69', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-06-09_70-70", value: 16.0, date: '2025-06-09 14:36:35', batch: '70-70', status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-06-10_71-71", value: 19.0, date: '2025-06-10 15:46:45', batch: '71-71', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-06-11_72-72", value: 13.7, date: '2025-06-11 16:56:55', batch: '72-72', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-06-12_73-73", value: 18.7, date: '2025-06-12 08:22:05', batch: '73-73', status: 1, name: '王五', controlStatus: '在控' },
        { dataId:"2025-06-13_74-74", value: 24.9, date: '2025-06-13 09:32:15', batch: '74-74', status: 0, name: '赵六', controlStatus: '警告' },
        { dataId:"2025-06-14_75-75", value: 17.5, date: '2025-06-14 10:42:25', batch: '75-75', status: 1, name: '蓝洋', controlStatus: '在控' },
        { dataId:"2025-06-15_76-76", value: 15.2, date: '2025-06-15 11:52:35', batch: '76-76', status: 1, name: '张三', controlStatus: '在控' },
        { dataId:"2025-06-16_77-77", value: 20.5, date: '2025-06-16 13:17:45', batch: '77-77', status: 1, name: '李四', controlStatus: '在控' },
        { dataId:"2025-06-17_78-78", value: 23.2, date: '2025-06-17 14:27:55', batch: '78-78', status: 0, name: '王五', controlStatus: '警告' },
        { dataId:"2025-06-18_79-79", value: 18.9, date: '2025-06-18 15:38:05', batch: '79-79', status: 1, name: '赵六', controlStatus: '在控' },
        { dataId:"2025-06-19_80-80", value: 16.8, date: '2025-06-19 16:48:15', batch: '80-80', status: 1, name: '蓝洋', controlStatus: '在控' }
      ],
      color: '#1976D2'
      // symbol: 自动分配为 'rect'（第1个）
    }
  ],
  
  // 图表配置（使用 LJ 质控图配置项）
  echartsConfig: {
    xAxisType: 'date',                // X轴显示方式：'date'-日期 | 'batch'-批次号
    showSplitLine: false,             // 显示实时分割线（深绿色竖线，默认false）
    showLine: true,                   // 显示折线
    showSymbol: true,                 // 显示数据点
    showPoints: true,                 // 显示质控点（包括叉叉标记，默认true）
    connectNulls: false,              // 连接空数据点
    showVerticalLine: false,          // 质控竖线（从点到X轴的垂直连线，默认false）
    verticalLineColor: '#cccccc',     // 质控竖线颜色（浅灰色，非必传）
    hiddenTopLine: false,             // 是否隐藏封顶线（默认显示，非必传）
    warningColor: '#FF9933',          // 警告线颜色（橙色，非必传）
    outOfControlColor: '#E53935',     // 失控线颜色（红色，非必传）
    splitLineColor: '#2E7D32',        // 实时分割线颜色（深绿色，非必传）
    // 标签显示配置（参考 LJ 质控图）
    showDate: false,                  // 质控点显示--质控日期（默认false）
    showStatus: false,                // 质控点显示--质控状态（默认false）
    showResult: true,                 // 质控点显示--质控结果（默认true）
    showOperator: false,              // 质控点显示--操作者（默认false）
    padZero: false                    // 质控数据精度不够是否补0（默认false）
    // 注意：Z图固定使用折线，不使用平滑曲线
    // 注意：limitUp 和 limitDown 已移到 zChartData 顶层
  }
}

/**
 * 空 series 测试数据
 * 用于验证即使没有数据系列，水平参考线（markLine）仍然正常显示
 */
export const emptySeriesData = {
  limitUp: 9,
  limitDown: 1,
  yAxisData: [
    { label: '-3SD', value: 2, color: '#ff0000' },
    { label: '-2SD', value: 3, color: '#ff9900' },
    { label: '-1SD', value: 4, color: '#666666', hidden: false },
    { label: '靶值', value: 5, color: '#00cc00' },
    { label: '+1SD', value: 6, color: '#666666', hidden: false },
    { label: '+2SD', value: 7, color: '#ff9900' },
    { label: '+3SD', value: 8, color: '#ff0000' }
  ],
  markLines: [
    { label: '+3SD', value: 8, color: '#ff0000' },
    { label: '+2SD', value: 7, color: '#ff9900' },
    { label: '+1SD', value: 6, color: '#999999', hidden: false },
    { label: '靶值', value: 5, color: '#00cc00' },
    { label: '-1SD', value: 4, color: '#999999', hidden: false },
    { label: '-2SD', value: 3, color: '#ff9900' },
    { label: '-3SD', value: 2, color: '#ff0000' }
  ],
  series: [], // 空数组，测试 markLine 是否仍然显示
  echartsConfig: {
    xAxisType: 'date',
    showSplitLine: false,
    showLine: true,
    showSymbol: true,
    showPoints: true,
    connectNulls: false,
    showVerticalLine: false,
    verticalLineColor: '#cccccc',
    hiddenTopLine: false,
    warningColor: '#FF9933',
    outOfControlColor: '#E53935',
    splitLineColor: '#2E7D32',
    showDate: false,
    showStatus: false,
    showResult: true,
    showOperator: false,
    padZero: false
  }
}
