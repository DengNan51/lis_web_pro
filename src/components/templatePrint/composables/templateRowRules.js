/**
 * 解析模板行数规则配置。
 * 文书系统会把 noneRows/maxRows 以对象或 JSON 字符串下发，这里统一为对象。
 */
export const parseTemplateRuleConfig = (config) => {
  if (!config) {
    return null;
  }

  if (typeof config === "string") {
    const trimmedConfig = config.trim();
    if (!trimmedConfig) {
      return null;
    }

    try {
      return JSON.parse(trimmedConfig);
    } catch (error) {
      console.error("解析模板行数规则失败:", error);
      return null;
    }
  }

  if (typeof config === "object") {
    return config;
  }

  return null;
};

const splitDataSetIds = (datasetId) => {
  if (!datasetId) {
    return [];
  }

  return String(datasetId)
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
};

export const getArrayDataRowCount = (value) => {
  if (!Array.isArray(value)) {
    return 0;
  }

  if (value.length === 1 && value[0] && typeof value[0] === "object" && !Array.isArray(value[0])) {
    const nestedArrayLengths = Object.values(value[0])
      .filter((item) => Array.isArray(item))
      .map((item) => item.length);

    if (nestedArrayLengths.length > 0) {
      return Math.max(...nestedArrayLengths);
    }
  }

  return value.length;
};

export const getAllDataSetRowCount = (dataObj) => {
  if (!dataObj || typeof dataObj !== "object") {
    return 0;
  }

  return Object.keys(dataObj).reduce((totalRows, key) => {
    const rowData = dataObj[key];
    return totalRows + getArrayDataRowCount(rowData);
  }, 0);
};

export const getDataSetRowCount = (dataObj, datasetId) => {
  const dataSetIds = splitDataSetIds(datasetId);
  if (dataSetIds.length === 0) {
    return getAllDataSetRowCount(dataObj);
  }

  return dataSetIds.reduce((totalRows, id) => {
    const rowData = dataObj?.[id];
    return totalRows + getArrayDataRowCount(rowData);
  }, 0);
};

export const getConfiguredDataSetCode = (ruleConfig) => {
  if (!ruleConfig || typeof ruleConfig !== "object") {
    return "";
  }

  const candidates = [ruleConfig.dataSetCode, ruleConfig.datasetCode, ruleConfig.code, ruleConfig.dataSetId, ruleConfig.datasetId];

  const matched = candidates.find((value) => value !== undefined && value !== null && String(value).trim() !== "");
  return matched === undefined ? "" : String(matched).trim();
};

export const getRuleRowCount = (dataObj, ruleConfig) => {
  return getDataSetRowCount(dataObj, getConfiguredDataSetCode(ruleConfig));
};

export const DEFAULT_MISSING_IMAGE_GROUP_LINE = 12;
export const DEFAULT_WITH_IMAGE_GROUP_LINE = 18;
export const FIXED_GROUP_LINE_CONFIG = {
  withImage: "",
  withoutImage: ""
};

export const toPositiveGroupLine = (value) => {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) && numberValue > 0 ? Math.floor(numberValue) : null;
};

const getImageGroupLineMode = (imageState = {}) => {
  if (imageState.usesPaginationImageFields) {
    return imageState.hasImageData ? "withImage" : "withoutImage";
  }
  return imageState.hasImageBinding && !imageState.hasImageData ? "withoutImage" : "withImage";
};

const getFixedGroupLine = (imageState = {}) => {
  return toPositiveGroupLine(FIXED_GROUP_LINE_CONFIG[getImageGroupLineMode(imageState)]);
};

const parseBooleanConfig = (value, defaultValue = false) => {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }

  return value === true || value === "true";
};

export const getMissingImageGroupLine = (config) => {
  const imageRule = config?.imageRule || {};
  const enabled = parseBooleanConfig(imageRule.enabled, true);

  return {
    enabled,
    groupLine: toPositiveGroupLine(imageRule.groupLine) || DEFAULT_MISSING_IMAGE_GROUP_LINE,
    withImageGroupLine: toPositiveGroupLine(imageRule.withImageGroupLine)
  };
};

const isEmptyBindingValue = (value) => {
  if (value === undefined || value === null) {
    return true;
  }
  if (typeof value === "string") {
    return value.trim() === "";
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  if (typeof value === "object") {
    return Object.keys(value).length === 0;
  }

  return false;
};

const isEmptyImageBindingValue = (value) => {
  if (isEmptyBindingValue(value)) {
    return true;
  }
  if (typeof value !== "string") {
    return false;
  }

  const normalizedValue = value.trim().toLowerCase();
  return normalizedValue === "null" || normalizedValue === "undefined";
};

const isDatasetImageElement = (element) => {
  if (!element || element.type !== "image") {
    return false;
  }

  const bindAttr = element.extension?.extend?.bindAttr;
  const imageOption = element.extension?.extend?.imageOption;

  return Boolean(bindAttr?.dataSourceName && bindAttr?.bindingPath && (!imageOption || imageOption.imageType === "dataset"));
};

export const collectDatasetImageBindings = (value, bindings = []) => {
  if (value === null || typeof value !== "object") {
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

const normalizePaginationImageFields = (imageRule = {}) => {
  const fields = imageRule?.paginationImageFields;

  if (Array.isArray(fields)) {
    return [...new Set(fields.map((field) => String(field).trim()).filter(Boolean))];
  }

  if (typeof fields === "string") {
    return [
      ...new Set(
        fields
          .split(",")
          .map((field) => field.trim())
          .filter(Boolean)
      )
    ];
  }

  return [];
};

const getBindingPathLastField = (bindingPath) => {
  const path = String(bindingPath || "").trim();
  const parts = path.split(".").filter(Boolean);
  return parts.length > 0 ? parts[parts.length - 1] : path;
};

const matchesPaginationImageField = (binding, fieldSet) => {
  const bindingPath = String(binding?.bindingPath || "").trim();
  return fieldSet.has(bindingPath) || fieldSet.has(getBindingPathLastField(bindingPath));
};

const createPaginationImageFieldSet = (configuredFields) => {
  const fieldSet = new Set();
  configuredFields.forEach((field) => {
    fieldSet.add(field);
    fieldSet.add(getBindingPathLastField(field));
  });
  return fieldSet;
};

const filterPaginationImageBindings = (imageBindings, imageRule = {}) => {
  const configuredFields = normalizePaginationImageFields(imageRule);
  const usesPaginationImageFields = configuredFields.length > 0;

  if (!usesPaginationImageFields) {
    return {
      configuredFields,
      usesPaginationImageFields,
      includedBindings: imageBindings,
      ignoredBindings: []
    };
  }

  const fieldSet = createPaginationImageFieldSet(configuredFields);
  const includedBindings = [];
  const ignoredBindings = [];

  imageBindings.forEach((binding) => {
    if (matchesPaginationImageField(binding, fieldSet)) {
      includedBindings.push(binding);
    } else {
      ignoredBindings.push(binding);
    }
  });

  return {
    configuredFields,
    usesPaginationImageFields,
    includedBindings,
    ignoredBindings
  };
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

  return bindingPath.split(".").reduce((result, key) => {
    if (result === undefined || result === null) {
      return undefined;
    }
    return result[key];
  }, targetData);
};

const getValueByPath = (dataObj, path) => {
  if (!dataObj || !path) {
    return undefined;
  }

  return String(path)
    .split(".")
    .reduce((result, key) => {
      if (result === null || result === undefined) {
        return undefined;
      }
      return result[key];
    }, dataObj);
};

export const getImageBindingValues = (data, dataSourceName, bindingPath) => {
  if (!data || !bindingPath) {
    return [];
  }

  const targetData = dataSourceName ? data[dataSourceName] : data;
  if (targetData === undefined || targetData === null) {
    return [];
  }

  if (Array.isArray(targetData)) {
    return targetData.map((record) => getValueByPath(record, bindingPath));
  }

  return [getValueByPath(targetData, bindingPath)];
};

export const getDatasetImageDataState = (tplData, dataObj, imageRule = {}) => {
  const allImageBindings = collectDatasetImageBindings(tplData);
  const { configuredFields, usesPaginationImageFields, includedBindings, ignoredBindings } = filterPaginationImageBindings(allImageBindings, imageRule);
  const imageBindings = includedBindings;

  if (usesPaginationImageFields) {
    console.log("[pagination-image] configuredFields:", configuredFields);
    console.log("[pagination-image] includedBindings:", includedBindings);
    console.log("[pagination-image] ignoredBindings:", ignoredBindings);
  }

  if (imageBindings.length === 0) {
    console.log(usesPaginationImageFields ? "[imageRule] 未检测到参与分页判定的动态图片绑定" : "[imageRule] 未检测到动态图片绑定");
    console.log("[pagination-image] hasImageData:", false);
    return {
      hasImageBinding: usesPaginationImageFields,
      hasImageData: false,
      presentBindings: [],
      missingBindings: [],
      configuredFields,
      includedBindings,
      ignoredBindings,
      usesPaginationImageFields
    };
  }

  const bindingStates = imageBindings.map(({ dataSourceName, bindingPath }) => {
    const values = getImageBindingValues(dataObj, dataSourceName, bindingPath);
    const hasData = values.some((value) => !isEmptyImageBindingValue(value));

    return {
      dataSourceName,
      bindingPath,
      hasData
    };
  });

  const presentBindings = bindingStates.filter((item) => item.hasData);
  const missingBindings = bindingStates.filter((item) => !item.hasData);
  const hasImageData = presentBindings.length > 0;
  console.log("[pagination-image] hasImageData:", hasImageData);

  console.log("[imageRule] 动态图片数据状态:", {
    hasImageData,
    presentBindings,
    missingBindings,
    configuredFields,
    ignoredBindings,
    usesPaginationImageFields
  });

  return {
    hasImageBinding: true,
    hasImageData,
    presentBindings,
    missingBindings,
    configuredFields,
    includedBindings,
    ignoredBindings,
    usesPaginationImageFields
  };
};

const normalizeTemplateTextValue = (value) =>
  String(value ?? "")
    .replace(/\u200B/g, "")
    .replace(/\u00A0/g, " ")
    .replace(/\u3000/g, " ");

const isBlankTemplateTextElement = (element) => {
  if (!element || typeof element !== "object") {
    return true;
  }
  if (element.control || element.controlId || element.trList || element.valueList) {
    return false;
  }
  if (element.type && !["text", "subscript", "superscript"].includes(element.type)) {
    return false;
  }
  return normalizeTemplateTextValue(element.value).trim() === "";
};

const isMissingDatasetImageElement = (element, dataObj) => {
  if (!isDatasetImageElement(element)) {
    return false;
  }

  const bindAttr = element.extension?.extend?.bindAttr;
  const values = getImageBindingValues(dataObj, bindAttr?.dataSourceName, bindAttr?.bindingPath);
  return !values.some((value) => !isEmptyImageBindingValue(value));
};

const isEffectiveTemplateContent = (element) => {
  if (!element || typeof element !== "object") {
    return false;
  }
  if (isBlankTemplateTextElement(element)) {
    return false;
  }
  if (element.type === "table") {
    return (element.trList || []).some((tr) => (tr.tdList || []).some((td) => (td.value || []).some(isEffectiveTemplateContent)));
  }
  return true;
};

const collapseMissingDatasetImageTable = (tableElement, dataObj) => {
  let removedImageCount = 0;

  tableElement.trList = (tableElement.trList || []).filter((tr) => {
    let rowRemovedImageCount = 0;

    (tr.tdList || []).forEach((td) => {
      const tdResult = collapseMissingDatasetImageList(td.value, dataObj);
      rowRemovedImageCount += tdResult.removedImageCount;
      removedImageCount += tdResult.removedImageCount;

      if (tdResult.removedImageCount > 0 && !tdResult.hasContent) {
        td.value = [];
      }
    });

    const rowHasContent = (tr.tdList || []).some((td) => (td.value || []).some(isEffectiveTemplateContent));
    if (rowRemovedImageCount > 0 && !rowHasContent) {
      console.log("[imageCollapse] 删除空动态图片表格行:", tr);
      return false;
    }
    return true;
  });

  return {
    removedImageCount,
    hasContent: (tableElement.trList || []).some((tr) => (tr.tdList || []).some((td) => (td.value || []).some(isEffectiveTemplateContent)))
  };
};

const collapseMissingDatasetImageList = (elements, dataObj) => {
  if (!Array.isArray(elements)) {
    return { removedImageCount: 0, hasContent: false };
  }

  let removedImageCount = 0;

  for (let index = elements.length - 1; index >= 0; index--) {
    const element = elements[index];

    if (isMissingDatasetImageElement(element, dataObj)) {
      console.log("[imageCollapse] 删除空动态图片元素:", {
        bindAttr: element.extension?.extend?.bindAttr,
        width: element.width,
        height: element.height,
        imgDisplay: element.imgDisplay
      });
      elements.splice(index, 1);
      removedImageCount++;
      continue;
    }

    if (element?.type === "table" && Array.isArray(element.trList)) {
      const tableResult = collapseMissingDatasetImageTable(element, dataObj);
      removedImageCount += tableResult.removedImageCount;
      if (tableResult.removedImageCount > 0 && !tableResult.hasContent) {
        console.log("[imageCollapse] 删除空动态图片表格:", element);
        elements.splice(index, 1);
      }
      continue;
    }

    if (Array.isArray(element?.valueList)) {
      const nestedResult = collapseMissingDatasetImageList(element.valueList, dataObj);
      removedImageCount += nestedResult.removedImageCount;
    }
  }

  return {
    removedImageCount,
    hasContent: elements.some(isEffectiveTemplateContent)
  };
};

export const collapseMissingDatasetImages = (tplData, dataObj) => {
  if (!tplData || !dataObj) {
    return tplData;
  }

  const sections = ["header", "main", "footer"];
  let removedImageCount = 0;

  sections.forEach((section) => {
    if (!Array.isArray(tplData[section])) {
      return;
    }
    const result = collapseMissingDatasetImageList(tplData[section], dataObj);
    removedImageCount += result.removedImageCount;
  });

  console.log("[imageCollapse] 空动态图片折叠完成:", { removedImageCount });
  return tplData;
};

export const hasMissingDatasetImageData = (tplData, dataObj, getBindingValue = defaultGetBindingValue) => {
  const imageBindings = collectDatasetImageBindings(tplData);

  if (imageBindings.length === 0) {
    console.log("未检测到动态图片绑定");
    return false;
  }

  const missingBindings = imageBindings.filter(({ dataSourceName, bindingPath }) => {
    const value = getBindingValue(dataObj, dataSourceName, bindingPath);
    return isEmptyImageBindingValue(value);
  });

  if (missingBindings.length > 0) {
    console.log("检测到动态图片数据为空:", missingBindings);
    return true;
  }

  console.log("动态图片数据完整");
  return false;
};

const normalizeImageState = (imageState = {}) => {
  return typeof imageState === "boolean" ? { hasImageBinding: true, hasImageData: !imageState } : imageState || {};
};

export const getSwitchGroupLine = (config) => {
  const normalizedConfig = parseTemplateRuleConfig(config);
  return toPositiveGroupLine(normalizedConfig?.groupLine);
};

export const getRenderGroupLine = (config, imageState = {}) => {
  const normalizedConfig = parseTemplateRuleConfig(config);
  const normalizedImageState = normalizeImageState(imageState);

  const fixedGroupLine = getFixedGroupLine(normalizedImageState);
  if (fixedGroupLine) {
    return fixedGroupLine;
  }
  if (!normalizedConfig) {
    return null;
  }

  const shouldUseMissingImageLine = normalizedImageState.hasImageBinding && !normalizedImageState.hasImageData;
  const imageRule = getMissingImageGroupLine(normalizedConfig);
  if (shouldUseMissingImageLine && imageRule.enabled) {
    return imageRule.groupLine;
  }

  return imageRule.withImageGroupLine || DEFAULT_WITH_IMAGE_GROUP_LINE;
};

export const getEffectiveGroupLine = getRenderGroupLine;
