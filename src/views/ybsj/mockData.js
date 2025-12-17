/**
 * @Description: 样本送检模块 Mock 数据
 * @Author: yxw
 * @Date: 2025-12-16
 */

// ==================== 全局配置 ====================
export const USE_MOCK = true; // 统一的Mock数据开关，上线前改为false

// ==================== 通用Mock数据 ====================

// 样本类型颜色映射
export const SAMPLE_COLORS = {
  血浆: "#FF6B6B",
  血清: "#4ECDC4",
  全血: "#95E1D3",
  尿液: "#F38181",
  粪便: "#AA96DA"
};

// 统计信息Mock数据
export const mockTagCount = [
  { sampleTubeName: "血浆", count: 12, color: "#FF6B6B" },
  { sampleTubeName: "血清", count: 8, color: "#4ECDC4" },
  { sampleTubeName: "全血", count: 15, color: "#95E1D3" },
  { sampleTubeName: "尿液", count: 5, color: "#F38181" }
];

// ==================== 未送检页面 Mock 数据 ====================

export const mockUnsentData = {
  total: 28,
  records: [
    {
      id: 1,
      sampleTime: "2025-01-15 09:30:00",
      sampler: "张护士",
      packageCode: "PKG20250115001",
      registrationNo: "HLW123456",
      patientName: "张一三",
      gender: "男",
      age: "45岁",
      tubeTypeName: "血浆",
      tubeTypeColor: "#FF6B6B",
      sampleType: "血浆",
      barcode: "BC20250115001",
      testItem: "血常规、肝功能",
      dept: "心内科",
      isEmergency: true,
      status: 0
    },
    {
      id: 2,
      sampleTime: "2025-01-15 10:15:00",
      sampler: "李护士",
      packageCode: "PKG20250115002",
      registrationNo: "HLW123457",
      patientName: "李思思",
      gender: "女",
      age: "32岁",
      tubeTypeName: "血清",
      tubeTypeColor: "#4ECDC4",
      sampleType: "血清",
      barcode: "BC20250115002",
      testItem: "肾功能、电解质",
      dept: "肾内科",
      isEmergency: false,
      status: 0
    },
    {
      id: 3,
      sampleTime: "2025-01-15 11:20:00",
      sampler: "王护士",
      packageCode: "PKG20250115003",
      registrationNo: "HLW123458",
      patientName: "王五五",
      gender: "男",
      age: "28岁",
      tubeTypeName: "全血",
      tubeTypeColor: "#95E1D3",
      sampleType: "全血",
      barcode: "BC20250115003",
      testItem: "血型鉴定",
      dept: "血液科",
      isEmergency: false,
      status: 0
    },
    {
      id: 4,
      sampleTime: "2025-01-15 14:30:00",
      sampler: "赵护士",
      packageCode: "PKG20250115004",
      registrationNo: "HLW123459",
      patientName: "赵六六",
      gender: "女",
      age: "58岁",
      tubeTypeName: "血浆",
      tubeTypeColor: "#FF6B6B",
      sampleType: "血浆",
      barcode: "BC20250115004",
      testItem: "凝血功能",
      dept: "血管外科",
      isEmergency: true,
      status: 0
    },
    {
      id: 5,
      sampleTime: "2025-01-15 15:45:00",
      sampler: "孙护士",
      packageCode: "PKG20250115005",
      registrationNo: "HLW123460",
      patientName: "孙七七",
      gender: "男",
      age: "71岁",
      tubeTypeName: "尿液",
      tubeTypeColor: "#F38181",
      sampleType: "尿液",
      barcode: "BC20250115005",
      testItem: "尿常规",
      dept: "泌尿外科",
      isEmergency: false,
      status: 0
    }
  ]
};

// ==================== 已送检页面 Mock 数据 ====================

export const mockSentData = {
  total: 35,
  records: [
    {
      id: 11,
      hospitalDeliveryTime: "2025-01-14 16:30:00",
      sender: "刘医生",
      externalTime: "2025-01-14 17:00:00",
      externalPerson: "快递员A",
      packageCode: "PKG20250114001",
      externalOrderNo: "SF1234567890",
      deliveryMethod: "快递配送",
      externalOrg: "中心检验科",
      patientName: "周八八",
      gender: "男",
      age: "39岁",
      tubeTypeName: "血清",
      tubeTypeColor: "#4ECDC4",
      barcode: "BC20250114001",
      isEmergency: false,
      testItem: "甲状腺功能",
      sampleStatus: "已送检",
      hospitalReceive: "2025-01-14 18:30:00",
      receiver: "检验科-王技师",
      externalReceiveTime: "2025-01-15 09:00:00",
      status: 1
    },
    {
      id: 12,
      hospitalDeliveryTime: "2025-01-14 17:15:00",
      sender: "陈医生",
      externalTime: "2025-01-14 17:45:00",
      externalPerson: "快递员B",
      packageCode: "PKG20250114002",
      externalOrderNo: "SF1234567891",
      deliveryMethod: "专人送达",
      externalOrg: "中心检验科",
      patientName: "吴九九",
      gender: "女",
      age: "25岁",
      tubeTypeName: "血浆",
      tubeTypeColor: "#FF6B6B",
      barcode: "BC20250114002",
      isEmergency: true,
      testItem: "血常规、CRP",
      sampleStatus: "已送检",
      hospitalReceive: "2025-01-14 19:00:00",
      receiver: "检验科-李技师",
      externalReceiveTime: "2025-01-15 10:30:00",
      status: 1
    },
    {
      id: 13,
      hospitalDeliveryTime: "2025-01-14 09:00:00",
      sender: "郑医生",
      externalTime: "2025-01-14 09:30:00",
      externalPerson: "快递员C",
      packageCode: "PKG20250114003",
      externalOrderNo: "YTO9876543210",
      deliveryMethod: "快递配送",
      externalOrg: "省级检验中心",
      patientName: "冯十十",
      gender: "男",
      age: "67岁",
      tubeTypeName: "全血",
      tubeTypeColor: "#95E1D3",
      barcode: "BC20250114003",
      isEmergency: false,
      testItem: "肿瘤标志物",
      sampleStatus: "已送检",
      hospitalReceive: "2025-01-14 10:00:00",
      receiver: "检验科-赵技师",
      externalReceiveTime: "2025-01-15 08:00:00",
      status: 1
    },
    {
      id: 14,
      hospitalDeliveryTime: "2025-01-14 13:20:00",
      sender: "韩医生",
      externalTime: "2025-01-14 14:00:00",
      externalPerson: "医院专车",
      packageCode: "PKG20250114004",
      externalOrderNo: "",
      deliveryMethod: "专人送达",
      externalOrg: "中心检验科",
      patientName: "卫一一",
      gender: "女",
      age: "42岁",
      tubeTypeName: "血清",
      tubeTypeColor: "#4ECDC4",
      barcode: "BC20250114004",
      isEmergency: false,
      testItem: "免疫球蛋白",
      sampleStatus: "已送检",
      hospitalReceive: "2025-01-14 14:30:00",
      receiver: "检验科-钱技师",
      externalReceiveTime: "2025-01-15 09:30:00",
      status: 1
    }
  ]
};

// ==================== 退回样本页面 Mock 数据 ====================

export const mockReturnedData = {
  total: 12,
  records: [
    {
      id: 21,
      returnTime: "2025-01-15 11:00:00",
      returnReason: "样本溶血",
      sampleTime: "2025-01-14 08:30:00",
      sampler: "张护士",
      packageCode: "PKG20250114101",
      registrationNo: "HLW123470",
      patientName: "蒋二二",
      gender: "男",
      age: "55岁",
      tubeTypeName: "血浆",
      tubeTypeColor: "#FF6B6B",
      sampleType: "血浆",
      barcode: "BC20250114101",
      testItem: "肝功能",
      dept: "消化内科",
      isEmergency: false,
      status: 2 // 退回状态
    },
    {
      id: 22,
      returnTime: "2025-01-15 10:30:00",
      returnReason: "样本量不足",
      sampleTime: "2025-01-14 09:15:00",
      sampler: "李护士",
      packageCode: "PKG20250114102",
      registrationNo: "HLW123471",
      patientName: "沈三三",
      gender: "女",
      age: "38岁",
      tubeTypeName: "血清",
      tubeTypeColor: "#4ECDC4",
      sampleType: "血清",
      barcode: "BC20250114102",
      testItem: "肾功能",
      dept: "肾内科",
      isEmergency: true,
      status: 2
    },
    {
      id: 23,
      returnTime: "2025-01-15 14:20:00",
      returnReason: "条码不清晰",
      sampleTime: "2025-01-14 10:00:00",
      sampler: "王护士",
      packageCode: "PKG20250114103",
      registrationNo: "HLW123472",
      patientName: "韩四四",
      gender: "男",
      age: "29岁",
      tubeTypeName: "全血",
      tubeTypeColor: "#95E1D3",
      sampleType: "全血",
      barcode: "BC20250114103",
      testItem: "血型+抗体筛查",
      dept: "输血科",
      isEmergency: false,
      status: 2
    },
    {
      id: 24,
      returnTime: "2025-01-15 15:40:00",
      returnReason: "样本凝固",
      sampleTime: "2025-01-14 11:30:00",
      sampler: "赵护士",
      packageCode: "PKG20250114104",
      registrationNo: "HLW123473",
      patientName: "杨五五",
      gender: "女",
      age: "61岁",
      tubeTypeName: "血浆",
      tubeTypeColor: "#FF6B6B",
      sampleType: "血浆",
      barcode: "BC20250114104",
      testItem: "凝血四项",
      dept: "血液科",
      isEmergency: false,
      status: 2
    }
  ]
};

// ==================== 通用工具函数 ====================

/**
 * 模拟API请求延迟
 * @param {number} ms 延迟毫秒数
 */
export const mockDelay = (ms = 300) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * 生成Mock API响应
 * @param {Object} data Mock数据
 * @param {number} delay 延迟时间
 */
export const mockApiResponse = async (data, delay = 300) => {
  await mockDelay(delay);
  return {
    code: 200,
    message: "success",
    data
  };
};

/**
 * 根据查询条件过滤数据（简单示例）
 * @param {Array} data 原始数据
 * @param {Object} query 查询条件
 */
export const filterMockData = (data, query = {}) => {
  let filtered = [...data];
  
  // 关键字搜索
  if (query.keyword) {
    filtered = filtered.filter(item => 
      item.patientName?.includes(query.keyword) ||
      item.barcode?.includes(query.keyword) ||
      item.registrationNo?.includes(query.keyword)
    );
  }
  
  // 类型筛选
  if (query.type) {
    filtered = filtered.filter(item => item.type === query.type);
  }
  
  // 科室筛选
  if (query.dept) {
    filtered = filtered.filter(item => item.deptId === query.dept);
  }
  
  return filtered;
};
