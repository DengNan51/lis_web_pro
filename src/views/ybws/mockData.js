/**
 * @Description: 样本签收模块 Mock 数据
 * @Author: yxw
 * @Date: 2025-12-16
 */

// ==================== 全局配置 ====================
export const USE_MOCK = true; // 统一的Mock数据开关，上线前改为false

// ==================== 通用Mock数据 ====================

// 统计信息Mock数据
export const mockTagCount = [
  { sampleTubeName: "尿常规", count: 210, color: "#FCD34D" },
  { sampleTubeName: "粪便", count: 100, color: "#9CA3AF" },
  { sampleTubeName: "临检血液", count: 420, color: "#FCA5A5" }
];

// ==================== 未签收页面 Mock 数据 ====================

export const mockWqsData = {
  total: 10,
  records: [
    {
      id: 1,
      deliveryTime: "黑玉维吉尔医院",
      arrivalTime: "心内科",
      barcode: "BC20251216001",
      patientName: "张三丰",
      address: "男",
      age: "45岁",
      expressSource: "门诊",
      testItem: "血浆",
      sampleCode: "静脉血",
      sampleNo: "血常规",
      tubeTypeColor: "#FCD34D",
      tubeTypeName: "黄管",
      status: 1
    },
    {
      id: 2,
      deliveryTime: "黑玉维吉尔医院",
      arrivalTime: "急诊科",
      barcode: "BC20251216002",
      patientName: "李思思",
      address: "女",
      age: "32岁",
      expressSource: "急诊",
      testItem: "血清",
      sampleCode: "静脉血",
      sampleNo: "肝功能",
      tubeTypeColor: "#9CA3AF",
      tubeTypeName: "灰管",
      status: 2
    },
    {
      id: 3,
      deliveryTime: "黑玉维吉尔医院",
      arrivalTime: "外科",
      barcode: "BC20251216003",
      patientName: "王五五",
      address: "男",
      age: "28岁",
      expressSource: "住院",
      testItem: "全血",
      sampleCode: "静脉血",
      sampleNo: "血型鉴定",
      tubeTypeColor: "#FCA5A5",
      tubeTypeName: "粉红色管",
      status: 3
    },
    {
      id: 4,
      deliveryTime: "黑玉维吉尔医院",
      arrivalTime: "儿科",
      barcode: "BC20251216004",
      patientName: "赵六六",
      address: "女",
      age: "6个月",
      expressSource: "门诊",
      testItem: "血浆",
      sampleCode: "静脉血",
      sampleNo: "血常规",
      tubeTypeColor: "#FCD34D",
      tubeTypeName: "黄管",
      status: 1
    },
    {
      id: 5,
      deliveryTime: "黑玉维吉尔医院",
      arrivalTime: "妇产科",
      barcode: "BC20251216005",
      patientName: "孙七七",
      address: "女",
      age: "30岁",
      expressSource: "门诊",
      testItem: "尿液",
      sampleCode: "尿液",
      sampleNo: "尿常规",
      tubeTypeColor: "#F97316",
      tubeTypeName: "橙管",
      status: 4
    }
  ]
};

// ==================== 未签收列表页面 Mock 数据 ====================

export const mockWqsListData = {
  total: 25,
  records: [
    {
      id: 1,
      barcode: "BC20251216001",
      registrationNo: "REG202512160001",
      bedNo: "201-1",
      patientName: "张三丰",
      gender: "男",
      age: "45岁",
      tubeType: "血浆管",
      tubeTypeColor: "#FF6B6B",
      tubeTypeName: "红管",
      sampleType: "静脉血",
      isEmergency: false,
      urgentFlag: false,
      testItem: "血常规、肝功能",
      sampleStatus: "待签收",
      deliveryTime: "2025-12-16 08:30:00",
      deliveryOrg: "黑玉维吉尔医院",
      deliveryDept: "心内科",
      outpatientNo: "OUT202512160001",
      inpatientNo: "IN202512160001",
      sampleTime: "2025-12-16 08:00:00",
      applyTime: "2025-12-16 07:30:00",
      applyDept: "心内科",
      applyDoctor: "王医生",
      applyOrderNo: "APP202512160001",
      visitType: "住院",
      phone: "13800138001",
      diagnosis: "高血压、冠心病",
      // 外送样本专用字段
      externalSeqNo: "WS001",
      deliveryMethod: "快递配送",
      expressCompany: "顺丰速运",
      externalTime: "2025-12-16 09:00:00",
      externalOrderNo: "SF202512160001",
      sampleCategory: "常规样本",
      reviewBatch: "批次001",
      packageNo: "PKG001",
      // 退回样本专用字段
      testGroup: "生化组",
      distributionTime: "2025-12-16 10:30:00",
      status: 1
    },
    {
      id: 2,
      barcode: "BC20251216002",
      registrationNo: "REG202512160002",
      bedNo: "302-2",
      patientName: "李思思",
      gender: "女",
      age: "32岁",
      tubeType: "血清管",
      tubeTypeColor: "#4ECDC4",
      tubeTypeName: "蓝管",
      sampleType: "静脉血",
      isEmergency: true,
      urgentFlag: true,
      testItem: "肾功能、电解质",
      sampleStatus: "待签收",
      deliveryTime: "2025-12-16 09:15:00",
      deliveryOrg: "黑玉维吉尔医院",
      deliveryDept: "急诊科",
      outpatientNo: "OUT202512160002",
      inpatientNo: "",
      sampleTime: "2025-12-16 09:00:00",
      applyTime: "2025-12-16 08:45:00",
      applyDept: "急诊科",
      applyDoctor: "李医生",
      applyOrderNo: "APP202512160002",
      visitType: "急诊",
      phone: "13800138002",
      diagnosis: "急性肾功能不全",
      // 外送样本专用字段
      externalSeqNo: "WS002",
      deliveryMethod: "自送",
      expressCompany: "",
      externalTime: "2025-12-16 10:00:00",
      externalOrderNo: "",
      sampleCategory: "急诊样本",
      reviewBatch: "批次002",
      packageNo: "PKG002",
      // 退回样本专用字段
      testGroup: "免疫组",
      distributionTime: "2025-12-16 11:00:00",
      status: 2
    },
    {
      id: 3,
      barcode: "BC20251216003",
      registrationNo: "REG202512160003",
      bedNo: "401-3",
      patientName: "王五五",
      gender: "男",
      age: "28岁",
      tubeType: "全血管",
      tubeTypeColor: "#95E1D3",
      tubeTypeName: "绿管",
      sampleType: "静脉血",
      isEmergency: false,
      urgentFlag: false,
      testItem: "血型鉴定",
      sampleStatus: "待签收",
      deliveryTime: "2025-12-16 10:20:00",
      deliveryOrg: "黑玉维吉尔医院",
      deliveryDept: "外科",
      outpatientNo: "",
      inpatientNo: "IN202512160003",
      sampleTime: "2025-12-16 10:00:00",
      applyTime: "2025-12-16 09:30:00",
      applyDept: "外科",
      applyDoctor: "赵医生",
      applyOrderNo: "APP202512160003",
      visitType: "住院",
      phone: "13800138003",
      diagnosis: "术前准备",
      // 外送样本专用字段
      externalSeqNo: "WS003",
      deliveryMethod: "快递配送",
      expressCompany: "中通快递",
      externalTime: "2025-12-16 11:30:00",
      externalOrderNo: "ZT202512160003",
      sampleCategory: "常规样本",
      reviewBatch: "批次001",
      packageNo: "PKG003",
      // 退回样本专用字段
      testGroup: "血库组",
      distributionTime: "2025-12-16 12:00:00",
      status: 3
    },
    {
      id: 4,
      barcode: "BC20251216004",
      registrationNo: "REG202512160004",
      bedNo: "101-5",
      patientName: "赵六六",
      gender: "女",
      age: "6个月",
      tubeType: "血浆管",
      tubeTypeColor: "#FF6B6B",
      tubeTypeName: "红管",
      sampleType: "静脉血",
      isEmergency: false,
      urgentFlag: false,
      testItem: "血常规",
      sampleStatus: "待签收",
      deliveryTime: "2025-12-16 11:00:00",
      deliveryOrg: "黑玉维吉尔医院",
      deliveryDept: "儿科",
      outpatientNo: "OUT202512160004",
      inpatientNo: "",
      sampleTime: "2025-12-16 10:45:00",
      applyTime: "2025-12-16 10:30:00",
      applyDept: "儿科",
      applyDoctor: "孙医生",
      applyOrderNo: "APP202512160004",
      visitType: "门诊",
      phone: "13800138004",
      diagnosis: "儿童常规体检",
      // 外送样本专用字段
      externalSeqNo: "WS004",
      deliveryMethod: "快递配送",
      expressCompany: "韵达快递",
      externalTime: "2025-12-16 12:00:00",
      externalOrderNo: "YD202512160004",
      sampleCategory: "儿科样本",
      reviewBatch: "批次003",
      packageNo: "PKG001",
      // 退回样本专用字段
      testGroup: "临检组",
      distributionTime: "2025-12-16 12:30:00",
      status: 1
    },
    {
      id: 5,
      barcode: "BC20251216005",
      registrationNo: "REG202512160005",
      bedNo: "",
      patientName: "孙七七",
      gender: "女",
      age: "30岁",
      tubeType: "尿液管",
      tubeTypeColor: "#F38181",
      tubeTypeName: "黄管",
      sampleType: "尿液",
      isEmergency: false,
      urgentFlag: false,
      testItem: "尿常规",
      sampleStatus: "待签收",
      deliveryTime: "2025-12-16 13:30:00",
      deliveryOrg: "黑玉维吉尔医院",
      deliveryDept: "妇产科",
      outpatientNo: "OUT202512160005",
      inpatientNo: "",
      sampleTime: "2025-12-16 13:15:00",
      applyTime: "2025-12-16 13:00:00",
      applyDept: "妇产科",
      applyDoctor: "周医生",
      applyOrderNo: "APP202512160005",
      visitType: "门诊",
      phone: "13800138005",
      diagnosis: "孕期检查",
      // 外送样本专用字段
      externalSeqNo: "WS005",
      deliveryMethod: "快递配送",
      expressCompany: "圆通快递",
      externalTime: "2025-12-16 14:00:00",
      externalOrderNo: "YT202512160005",
      sampleCategory: "妇科样本",
      reviewBatch: "批次002",
      packageNo: "PKG002",
      // 退回样本专用字段
      testGroup: "临检组",
      distributionTime: "2025-12-16 14:30:00",
      status: 1
    }
  ]
};

// ==================== 退回标本数据 ====================

export const mockReturnSampleData = [
  {
    id: 1,
    sampleType: "血浆",
    testItem: "血常规",
    patientName: "张三丰",
    gender: "男",
    age: "17岁",
    orgName: "黑玉维吉尔医院",
    deptName: "心内科",
    testNo: "TEST001"
  },
  {
    id: 2,
    sampleType: "血浆",
    testItem: "血常规",
    patientName: "张三丰",
    gender: "男",
    age: "6个月",
    orgName: "黑玉维吉尔医院",
    deptName: "心内科",
    testNo: "TEST002"
  },
  {
    id: 3,
    sampleType: "血清",
    testItem: "肝功能",
    patientName: "李相奚",
    gender: "女",
    age: "1岁1月",
    orgName: "黑玉维吉尔医院",
    deptName: "儿科",
    testNo: "TEST003"
  },
  {
    id: 4,
    sampleType: "全血",
    testItem: "血型鉴定",
    patientName: "李莲花",
    gender: "男",
    age: "67岁",
    orgName: "黑玉维吉尔医院",
    deptName: "外科",
    testNo: "TEST004"
  },
  {
    id: 5,
    sampleType: "尿液",
    testItem: "尿常规",
    patientName: "方有病",
    gender: "女",
    age: "3岁",
    orgName: "黑玉维吉尔医院",
    deptName: "泌尿外科",
    testNo: "TEST005"
  }
];

// ==================== 拒收原因配置 ====================

export const mockRejectReasons = [
  { label: "样本溶血", value: "1" },
  { label: "样本量不足", value: "2" },
  { label: "样本凝固", value: "3" },
  { label: "条码不清晰", value: "4" },
  { label: "容器破损", value: "5" },
  { label: "样本污染", value: "6" },
  { label: "标本信息不符", value: "7" },
  { label: "其他", value: "99" }
];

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
 * 根据查询条件过滤数据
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
  
  return filtered;
};
