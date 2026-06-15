/**
 * 解析模板行数规则配置。
 * 文书系统会把 noneRows/maxRows 以对象或 JSON 字符串下发，这里统一为对象。
 */
export const parseTemplateRuleConfig = (config) => {
  if (!config) {
    return null;
  }

  if (typeof config === 'string') {
    const trimmedConfig = config.trim();
    if (!trimmedConfig) {
      return null;
    }

    try {
      return JSON.parse(trimmedConfig);
    } catch (error) {
      console.error('解析模板行数规则失败:', error);
      return null;
    }
  }

  if (typeof config === 'object') {
    return config;
  }

  return null;
};

const splitDataSetIds = (datasetId) => {
  if (!datasetId) {
    return [];
  }

  return String(datasetId)
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
};

export const getAllDataSetRowCount = (dataObj) => {
  if (!dataObj || typeof dataObj !== 'object') {
    return 0;
  }

  return Object.keys(dataObj).reduce((totalRows, key) => {
    const rowData = dataObj[key];
    return Array.isArray(rowData) ? totalRows + rowData.length : totalRows;
  }, 0);
};

export const getDataSetRowCount = (dataObj, datasetId) => {
  const dataSetIds = splitDataSetIds(datasetId);
  if (dataSetIds.length === 0) {
    return getAllDataSetRowCount(dataObj);
  }

  return dataSetIds.reduce((totalRows, id) => {
    const rowData = dataObj?.[id];
    return Array.isArray(rowData) ? totalRows + rowData.length : totalRows;
  }, 0);
};

export const getConfiguredDataSetCode = (ruleConfig) => {
  if (!ruleConfig || typeof ruleConfig !== 'object') {
    return '';
  }

  const candidates = [
    ruleConfig.dataSetCode,
    ruleConfig.datasetCode,
    ruleConfig.code,
    ruleConfig.dataSetId,
    ruleConfig.datasetId
  ];

  const matched = candidates.find((value) => value !== undefined && value !== null && String(value).trim() !== '');
  return matched === undefined ? '' : String(matched).trim();
};

export const getRuleRowCount = (dataObj, ruleConfig) => {
  return getDataSetRowCount(dataObj, getConfiguredDataSetCode(ruleConfig));
};
