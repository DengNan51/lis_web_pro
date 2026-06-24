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

export const DEFAULT_MISSING_IMAGE_GROUP_LINE = 15;

const parseBooleanConfig = (value, defaultValue = false) => {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }

  return value === true || value === 'true';
};

export const getMissingImageGroupLine = (config) => {
  const imageRule = config?.imageRule || {};
  const enabled = parseBooleanConfig(imageRule.enabled, true);
  const groupLine = Number(imageRule.groupLine);

  return {
    enabled,
    groupLine: Number.isFinite(groupLine) && groupLine > 0
      ? groupLine
      : DEFAULT_MISSING_IMAGE_GROUP_LINE
  };
};

const isEmptyBindingValue = (value) => {
  if (value === undefined || value === null) {
    return true;
  }
  if (typeof value === 'string') {
    return value.trim() === '';
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  if (typeof value === 'object') {
    return Object.keys(value).length === 0;
  }

  return false;
};

const isDatasetImageElement = (element) => {
  if (!element || element.type !== 'image') {
    return false;
  }

  const bindAttr = element.extension?.extend?.bindAttr;
  const imageOption = element.extension?.extend?.imageOption;

  return Boolean(
    bindAttr?.dataSourceName &&
    bindAttr?.bindingPath &&
    (!imageOption || imageOption.imageType === 'dataset')
  );
};

export const collectDatasetImageBindings = (value, bindings = []) => {
  if (value === null || typeof value !== 'object') {
    return bindings;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => collectDatasetImageBindings(item, bindings));
    return bindings;
  }

  if (isDatasetImageElement(value)) {
    const bindAttr = value.extension.extend.bindAttr;
    bindings.push({
      dataSourceName: bindAttr.dataSourceName,
      bindingPath: bindAttr.bindingPath
    });
  }

  for (const key in value) {
    if (!Object.prototype.hasOwnProperty.call(value, key)) {
      continue;
    }
    collectDatasetImageBindings(value[key], bindings);
  }

  return bindings;
};

const defaultGetBindingValue = (data, dataSourceName, bindingPath) => {
  if (!data || !bindingPath) {
    return undefined;
  }

  let targetData = dataSourceName ? data[dataSourceName] : data;
  if (Array.isArray(targetData)) {
    targetData = targetData.length > 0 ? targetData[0] : undefined;
  }

  if (!targetData) {
    return undefined;
  }

  return bindingPath.split('.').reduce((result, key) => {
    if (result === undefined || result === null) {
      return undefined;
    }
    return result[key];
  }, targetData);
};

export const hasMissingDatasetImageData = (
  tplData,
  dataObj,
  getBindingValue = defaultGetBindingValue
) => {
  const imageBindings = collectDatasetImageBindings(tplData);

  if (imageBindings.length === 0) {
    console.log('未检测到动态图片绑定');
    return false;
  }

  const missingBindings = imageBindings.filter(({ dataSourceName, bindingPath }) => {
    const value = getBindingValue(dataObj, dataSourceName, bindingPath);
    return isEmptyBindingValue(value);
  });

  if (missingBindings.length > 0) {
    console.log('检测到动态图片数据为空:', missingBindings);
    return true;
  }

  console.log('动态图片数据完整');
  return false;
};

export const getEffectiveGroupLine = (config, hasMissingImageData) => {
  const normalizedConfig = parseTemplateRuleConfig(config);
  const configuredGroupLine = Number(normalizedConfig?.groupLine);
  const hasConfiguredGroupLine = Number.isFinite(configuredGroupLine) && configuredGroupLine > 0;

  if (!hasConfiguredGroupLine) {
    return null;
  }

  const imageRule = getMissingImageGroupLine(normalizedConfig);
  if (hasMissingImageData && imageRule.enabled) {
    return Math.max(configuredGroupLine, imageRule.groupLine);
  }

  return configuredGroupLine;
};
