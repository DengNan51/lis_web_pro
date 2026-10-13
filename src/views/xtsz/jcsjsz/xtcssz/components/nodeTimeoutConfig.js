// 节点顺序及编码来自节点超时接口文档，终点支持核收、仪器回传、初审、审核。
export const timeoutNodes = [
  { code: "apply", name: "申请" },
  { code: "sample", name: "采样" },
  { code: "inspect", name: "送检" },
  { code: "sign", name: "签收" },
  { code: "accept", name: "核收" },
  { code: "instrument", name: "仪器回传" },
  { code: "first_review", name: "初审" },
  { code: "final_review", name: "审核" }
];

// 参数编码独立于 valueType，其他 input 参数继续使用原输入框。
export const isNodeTimeoutConfig = (paramCode) => paramCode == "cgjy_048" || paramCode == "wswjy_052";

// 校验并生成 JSON；不完整、重复或非法规则必须先修正，不能静默丢弃。
export const stringifyTimeoutRules = (rows) => {
  const config = {};
  rows.forEach((row, index) => {
    const startIndex = timeoutNodes.findIndex((node) => node.code == row.startNodeCode);
    const endIndex = timeoutNodes.findIndex((node) => node.code == row.endNodeCode);
    if (startIndex < 0 || endIndex < 4 || startIndex >= endIndex) {
      throw new Error(`第 ${index + 1} 条规则：请选择有效的起点和终点，起点必须早于终点`);
    }
    if (!Number.isSafeInteger(row.maxMinutes) || row.maxMinutes <= 0) {
      throw new Error(`第 ${index + 1} 条规则：分钟数必须是正整数`);
    }
    const code = `${row.startNodeCode}_to_${row.endNodeCode}`;
    if (Object.hasOwn(config, code)) throw new Error(`第 ${index + 1} 条规则：节点组合重复`);
    config[code] = row.maxMinutes;
  });
  return JSON.stringify(config);
};

// 解析现有参数并验证字段，禁止将无效配置自动当成空配置覆盖。
export const parseTimeoutRules = (paramValue) => {
  let config;
  try {
    config = JSON.parse(paramValue);
  } catch (error) {
    throw new Error("节点超时配置不是合法 JSON，请打开配置弹窗重新配置");
  }
  if (!config || typeof config != "object" || Array.isArray(config)) {
    throw new Error("节点超时配置必须是 JSON 对象");
  }
  const rows = Object.entries(config).map(([code, maxMinutes]) => {
    const [startNodeCode, endNodeCode] = code.split("_to_");
    if (`${startNodeCode}_to_${endNodeCode}` != code) throw new Error(`节点超时配置包含无效编码：${code}`);
    return { startNodeCode, endNodeCode, maxMinutes };
  });
  stringifyTimeoutRules(rows);
  return rows;
};
