import Editor from '@hufe921/canvas-editor';
import { cloneDeep } from 'lodash-es';
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import {
  collapseMissingDatasetImages,
  getDatasetImageDataState,
  getAllDataSetRowCount,
  getEffectiveGroupLine,
  getRuleRowCount,
  parseTemplateRuleConfig
} from './templateRowRules.js';
import {
  buildPaginationPlan,
  createNoPaginationPlan,
  getColumnOffsetsForPage,
  getPagedColumnDataSource,
  MAX_AUTO_RENDER_PAGES,
  PAGE_BREAK_ELEMENT,
  splitDataForColumns
} from './templateColumnPagination.js';
import { buildDataSetQueryParams } from './dataSetQueryParams.js';
import { getTemplatePrintOption } from './printMode.js';
import {
  DEFAULT_STYLES,
  FIELD_TYPE_STYLES,
  applyCellStyleRules,
  matchFieldType,
  parseStyleRulesFromConfig
} from './dynamicTableConstants.js';

/**
 * Canvas 渲染 Composable
 * 负责 Canvas Editor 的渲染和实例管理
 */
export function useCanvasRenderer() {
  const canvasInstanceMap = ref({}); // id → { instance, canvas, templateId }
  const columnConfigCache = new Map();

  const generateCacheKey = (config, dataObj) => {
    const headerDataSource = config.headerConfig?.dataSourceName || '';
    const headerData = dataObj[headerDataSource];
    const dataLength = Array.isArray(headerData) ? headerData.length : 0;
    return `${config.mode || 'mixed'}_${headerDataSource}_${dataLength}_${JSON.stringify(config.fallbackColumns || [])}`;
  };

  const getCachedColumnConfig = (cacheKey) => {
    return columnConfigCache.get(cacheKey) || null;
  };

  const setCachedColumnConfig = (cacheKey, columns) => {
    if (columnConfigCache.size > 100) {
      const firstKey = columnConfigCache.keys().next().value;
      columnConfigCache.delete(firstKey);
    }

    columnConfigCache.set(cacheKey, columns);
  };

  const getValueByPath = (dataObj, path) => {
    if (!dataObj || !path) return undefined;

    return String(path)
      .split('.')
      .reduce((result, key) => {
        if (result === null || result === undefined) return undefined;
        return result[key];
      }, dataObj);
  };

  const inferStyleFromFieldName = (fieldName) => {
    const fieldType = matchFieldType(fieldName);
    return FIELD_TYPE_STYLES[fieldType] || FIELD_TYPE_STYLES.DEFAULT;
  };

  const isDateString = (value) => {
    if (!value || typeof value !== 'string') return false;

    const datePatterns = [
      /^\d{4}-\d{2}-\d{2}$/,
      /^\d{4}\/\d{2}\/\d{2}$/,
      /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/,
      /^\d{2}:\d{2}(:\d{2})?$/
    ];

    return datePatterns.some((pattern) => pattern.test(value.trim()));
  };

  const isStatusValue = (value) => {
    if (!value || typeof value !== 'string') return false;

    const statusValues = [
      '正常',
      '异常',
      '待处理',
      '已处理',
      '进行中',
      '已完成',
      '已取消',
      '启用',
      '禁用',
      '通过',
      '未通过'
    ];

    return statusValues.some((status) => value.includes(status));
  };

  const isUrlString = (value) => {
    if (!value || typeof value !== 'string') return false;

    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const isEmailString = (value) => {
    return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const isPhoneString = (value) => {
    if (!value || typeof value !== 'string') return false;

    const cleanValue = value.replace(/[\s\-()]/g, '');
    return /^1[3-9]\d{9}$/.test(cleanValue) || /^\d{3,4}-?\d{7,8}$/.test(cleanValue);
  };

  const isIdString = (value) => {
    return typeof value === 'string' && /^[A-Za-z0-9_-]{1,32}$/.test(value);
  };

  const inferStyleFromFieldType = (sampleValue, fieldName = '') => {
    if (sampleValue === null || sampleValue === undefined || sampleValue === '') {
      return inferStyleFromFieldName(fieldName);
    }

    if (typeof sampleValue === 'number' || (!Number.isNaN(Number(sampleValue)) && String(sampleValue).trim() !== '')) {
      return FIELD_TYPE_STYLES.NUMERIC;
    }

    if (isDateString(String(sampleValue))) {
      return FIELD_TYPE_STYLES.DATETIME;
    }

    if (isStatusValue(String(sampleValue))) {
      return FIELD_TYPE_STYLES.STATUS;
    }

    if (isUrlString(String(sampleValue)) || isEmailString(String(sampleValue)) || isPhoneString(String(sampleValue))) {
      return FIELD_TYPE_STYLES.DESCRIPTION;
    }

    if (isIdString(String(sampleValue))) {
      return FIELD_TYPE_STYLES.CODE;
    }

    return inferStyleFromFieldName(fieldName);
  };

  const inferFieldStyle = (fieldName, sampleValue) => {
    const typeStyle = inferStyleFromFieldType(sampleValue, fieldName);

    if (
      typeStyle.width === DEFAULT_STYLES.COLUMN_WIDTH &&
      typeStyle.align === DEFAULT_STYLES.CELL_ALIGN
    ) {
      return inferStyleFromFieldName(fieldName);
    }

    return typeStyle;
  };

  const normalizeColumn = (columnConfig = {}, sampleRow = {}) => {
    const key = columnConfig.columnKey || columnConfig.key || columnConfig.prop || columnConfig.field;
    const label = columnConfig.columnLabel || columnConfig.label || columnConfig.title || key;
    const sampleValue = key ? sampleRow[key] : undefined;
    const inferredStyle = inferFieldStyle(key, sampleValue);

    return {
      key,
      label,
      visible: columnConfig.isVisible !== false && columnConfig.visible !== false,
      sortOrder: Number(columnConfig.sortOrder ?? columnConfig.order ?? DEFAULT_STYLES.DEFAULT_SORT_ORDER),
      width: Number(columnConfig.width || inferredStyle.width || DEFAULT_STYLES.COLUMN_WIDTH),
      align: columnConfig.align || inferredStyle.align || DEFAULT_STYLES.CELL_ALIGN,
      fontSize: Number(columnConfig.fontSize || inferredStyle.fontSize || DEFAULT_STYLES.FONT_SIZE),
      bold: columnConfig.bold !== undefined ? columnConfig.bold : inferredStyle.bold,
      color: columnConfig.color || null,
      background: columnConfig.background || null,
      styleRules: parseStyleRulesFromConfig(columnConfig)
    };
  };

  const getColumnConfigurations = (config, dataObj) => {
    const cacheKey = generateCacheKey(config, dataObj);
    const cachedColumns = getCachedColumnConfig(cacheKey);
    if (cachedColumns) return cachedColumns;

    const { headerConfig = {}, dataConfig = {}, fallbackColumns = [] } = config;
    const headerRows = Array.isArray(dataObj?.[headerConfig.dataSourceName])
      ? dataObj[headerConfig.dataSourceName]
      : [];

    let columns = [];

    if (headerRows.length > 0) {
      const labelField = headerConfig.labelField || 'columnLabel';
      const keyField = headerConfig.keyField || 'columnKey';
      const visibleField = headerConfig.visibleField || 'isVisible';
      const orderField = headerConfig.orderField || 'sortOrder';
      const widthField = headerConfig.widthField || 'width';
      const alignField = headerConfig.alignField || 'align';

      columns = headerRows
        .map((row) => normalizeColumn({
          ...row,
          columnLabel: row[labelField],
          columnKey: row[keyField],
          isVisible: row[visibleField],
          sortOrder: row[orderField],
          width: row[widthField],
          align: row[alignField]
        }))
        .filter((column) => column.key && column.visible)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }

    if (columns.length === 0 && Array.isArray(fallbackColumns) && fallbackColumns.length > 0) {
      columns = fallbackColumns
        .map((column) => normalizeColumn(column))
        .filter((column) => column.key && column.visible)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }

    if (columns.length === 0) {
      const dataRows = getDataRows(config, dataObj);
      const sampleRow = dataRows[0] || {};
      columns = Object.keys(sampleRow).map((key, index) => ({
        ...normalizeColumn({ key, label: key, sortOrder: index }, sampleRow),
        sortOrder: index
      }));
    }

    setCachedColumnConfig(cacheKey, columns);
    return columns;
  };

  const getDataRows = (config, dataObj) => {
    const { dataConfig = {} } = config;
    let dataSource = dataConfig.dataSourceName ? dataObj?.[dataConfig.dataSourceName] : dataObj;

    if (dataConfig.bindingPath) {
      dataSource = getValueByPath(dataSource, dataConfig.bindingPath);
    }

    if (Array.isArray(dataSource)) {
      return dataSource;
    }

    if (dataSource && typeof dataSource === 'object') {
      return [dataSource];
    }

    return [];
  };

  const createTextValue = (value, style = {}) => ({
    value: value === undefined || value === null ? '' : String(value),
    size: style.size || style.fontSize || DEFAULT_STYLES.FONT_SIZE,
    bold: style.bold || false,
    italic: style.italic || false,
    color: style.color || null
  });

  const buildTableStructure = (columns, dataRows, config, templateTable = null) => {
    const totalWidth = columns.reduce((sum, col) => sum + Number(col.width || DEFAULT_STYLES.COLUMN_WIDTH), 0);
    const { defaultStyle = {} } = config;

    const table = {
      type: 'table',
      value: '',
      width: totalWidth,
      colgroup: columns.map((col) => ({ width: Number(col.width || DEFAULT_STYLES.COLUMN_WIDTH) })),
      trList: []
    };

    let templateHeaderTdStyle = null;
    let templateDataTdStyle = null;

    if (templateTable?.trList?.length > 0) {
      const headerTd = templateTable.trList[0]?.tdList?.[0];
      if (headerTd) {
        const { value, colspan, rowspan, rowFlex, ...styleProps } = headerTd;
        templateHeaderTdStyle = styleProps;
      }

      const dataTd = templateTable.trList[1]?.tdList?.[0] || headerTd;
      if (dataTd) {
        const { value, colspan, rowspan, rowFlex, ...styleProps } = dataTd;
        templateDataTdStyle = styleProps;
      }
    }

    table.trList.push({
      height: 30,
      tdList: columns.map((col) => {
        const cell = {
          colspan: 1,
          rowspan: 1,
          rowFlex: defaultStyle.headerAlign || DEFAULT_STYLES.HEADER_ALIGN,
          value: [createTextValue(col.label, {
            fontSize: col.fontSize,
            bold: defaultStyle.headerBold !== undefined ? defaultStyle.headerBold : DEFAULT_STYLES.HEADER_BOLD,
            color: col.color
          })]
        };

        return Object.assign(cell, templateHeaderTdStyle || {}, {
          rowFlex: defaultStyle.headerAlign || DEFAULT_STYLES.HEADER_ALIGN,
          value: cell.value
        });
      })
    });

    dataRows.forEach((row) => {
      table.trList.push({
        height: 30,
        tdList: columns.map((col) => {
          const cellStyle = applyCellStyleRules(row[col.key], col, row);
          const cell = {
            colspan: 1,
            rowspan: 1,
            rowFlex: col.align || defaultStyle.cellAlign || DEFAULT_STYLES.CELL_ALIGN,
            value: [createTextValue(row[col.key], {
              ...cellStyle,
              fontSize: col.fontSize
            })]
          };

          return Object.assign(cell, templateDataTdStyle || {}, {
            rowFlex: col.align || defaultStyle.cellAlign || DEFAULT_STYLES.CELL_ALIGN,
            value: cell.value
          });
        })
      });
    });

    return table;
  };

  const buildEmptyTable = (config = {}) => ({
    type: 'table',
    colgroup: [{
      width: config.defaultStyle?.columnWidth || DEFAULT_STYLES.COLUMN_WIDTH
    }],
    trList: [{
      height: 30,
      tdList: [{
        colspan: 1,
        rowspan: 1,
        rowFlex: config.defaultStyle?.cellAlign || DEFAULT_STYLES.CELL_ALIGN,
        value: [createTextValue('暂无数据', {
          fontSize: config.defaultStyle?.fontSize || DEFAULT_STYLES.FONT_SIZE
        })]
      }]
    }]
  });

  const renderDynamicTable = (tableElement, dataObj) => {
    const dynamicTableConfig = tableElement.extension?.extend?.dynamicTableConfig;

    if (!dynamicTableConfig?.isDynamic) {
      return tableElement;
    }

    try {
      const columns = getColumnConfigurations(dynamicTableConfig.config || {}, dataObj);
      if (columns.length === 0) {
        return buildEmptyTable(dynamicTableConfig.config);
      }

      const dataRows = getDataRows(dynamicTableConfig.config || {}, dataObj);
      const table = buildTableStructure(columns, dataRows, dynamicTableConfig.config || {}, tableElement);
      const { trList: _trList, colgroup: _colgroup, ...otherProps } = tableElement;
      Object.assign(table, otherProps);

      if (tableElement.extension) {
        table.extension = tableElement.extension;
      }

      return table;
    } catch (error) {
      console.error('[renderDynamicTable] 渲染失败:', error);
      return buildEmptyTable(dynamicTableConfig?.config);
    }
  };

  /**
   * 判断表格行是否为动态行
   * @param {Object} tr - 表格行对象
   * @returns {boolean} 是否为动态行
   */
  const isDynamicTr = (tr) => {
    for (const td of tr.tdList) {
      for (const value of td.value) {
        if (value.type === 'control') {
          const valueType = value.control.extension.extend.bindAttr.valueType;
          if (valueType === '2') {
            return true;
          }
        }
      }
    }
    return false;
  };

  /**
   * 获取动态行属性
   * @param {Object} tr - 表格行对象
   * @returns {Object} 动态行属性
   */
  const dynamicTrAttr = (tr) => {
    let dataSource = "";
    let mainKey = "";
    let minRows = 0;
    let itemKeys = [];
    let itemTds = [];
    let itemColumnIndices = [];  // 新增：记录每个单元格的 columnIndex
    let isFirst = true;
    let overMinRowsStrategy = "auto";
    let isFlatArray = false;
    let columnIndex = null;  // 保留用于向后兼容
    
    for (const td of tr.tdList) {
      let cloneTd = cloneDeep(td);
      let tdColumnIndex = null;  // 当前单元格的 columnIndex
      let foundDynamic = false;
      
      if (td.value.length > 0) {
        for (const value of td.value) {
          if (value.type === 'control') {
            const bindAttr = value.control.extension.extend.bindAttr;
            const valueType = bindAttr.valueType;
            const columnIndexTemp = bindAttr.columnIndex;
            
            if (valueType === '2') {
              foundDynamic = true;
              
              // 记录当前单元格的 columnIndex
              if (columnIndexTemp !== undefined && columnIndexTemp !== null) {
                tdColumnIndex = parseInt(columnIndexTemp);
              }
              
              if (isFirst) {
                if (bindAttr.minRows) minRows = parseInt(bindAttr.minRows);
                if (bindAttr.overMinRowsStrategy) overMinRowsStrategy = bindAttr.overMinRowsStrategy;
                columnIndex = tdColumnIndex;  // 保留第一个的兼容性
              }
              isFirst = false;
              dataSource = bindAttr.dataSourceName;
              
              const bindingPath = bindAttr.bindingPath;
              if (bindingPath.includes('.')) {
                mainKey = bindingPath.split('.')[0];
                isFlatArray = false;
              } else {
                mainKey = '';
                isFlatArray = true;
              }
              
              itemKeys.push(bindingPath);
              cloneTd.value[0].control.extension = {};
              break;
            } else {
              itemKeys.push("");
            }
          } else {
            itemKeys.push("");
          }
        }
      } else {
        itemKeys.push("");
      }
      
      // 记录每个单元格的 columnIndex（动态单元格有值，其他为 null）
      itemColumnIndices.push(foundDynamic ? tdColumnIndex : null);
      itemTds.push(cloneTd);
    }
    
    return {
      dataSource,
      mainKey,
      itemKeys,
      itemTds,
      itemColumnIndices,  // 新增：每个单元格的 columnIndex
      minRows,
      overMinRowsStrategy,
      isFlatArray,
      columnIndex
    };
  };

  const getDynamicRowAttrForPagination = (tr) => {
    if (!isDynamicTr(tr)) {
      return null;
    }

    return dynamicTrAttr(tr);
  };

  /**
   * 渲染模板到指定容器
   * @param {Object} editorData - 模板数据
   * @param {Object} dataObj - 业务数据
   * @param {HTMLElement} container - 容器元素
   * @param {Function} setControlValueList - 设置控件值的函数
   * @param {Function} traverse - 遍历函数
   * @param {Function} replaceImage - 替换图片的函数
   * @param {Object} splitConfig - 数据裁剪配置 { groupLine }
   * @returns {Promise<Editor>} 编辑器实例
   */
  const renderTemplateToContainer = async (
    editorData, 
    dataObj, 
    container,
    setControlValueList,
    traverse,
    replaceImage,
    splitConfig = null
  ) => {
    const tplData = editorData.data;
    const sourceMainList = cloneDeep(tplData.main || []);
    const paginationPlan = buildPaginationPlan(
      sourceMainList,
      dataObj,
      splitConfig,
      getDynamicRowAttrForPagination
    );
    const effectivePageCount = Math.min(paginationPlan.pageCount, MAX_AUTO_RENDER_PAGES);
    const shouldSplitData = Boolean(paginationPlan.rowsPerColumn) && paginationPlan.columnsPerPage > 1;
    console.log('[pagination] 渲染分页计划:', paginationPlan);

    if (paginationPlan.pageCount > MAX_AUTO_RENDER_PAGES) {
      const message = `数据量过大，当前最多自动展开 ${MAX_AUTO_RENDER_PAGES} 页，已仅展示前 ${MAX_AUTO_RENDER_PAGES} 页。`;
      console.warn('[renderTemplateToContainer]', message, paginationPlan);
      ElMessage.warning(message);
    }

    if (splitConfig?.groupLine) {
      console.log('使用裁剪配置:', splitConfig);
    }

    if (shouldSplitData) {
      dataObj = splitDataForColumns(dataObj, paginationPlan);
    }

    const renderMainList = (mainList, columnOffsets = {}) => {
      const mainReList = [];

      for (const item of mainList) {
        if (item.type === 'table') {
          const isDynamicTable = item.extension?.extend?.dynamicTableConfig?.isDynamic;
          if (isDynamicTable) {
            mainReList.push(renderDynamicTable(item, dataObj));
            continue;
          }

          const colneTable = cloneDeep(item);
          colneTable.trList = [];

          for (const tr of item.trList) {
            const isDynamic = isDynamicTr(tr);

            if (isDynamic) {
              const trAttr = dynamicTrAttr(tr);

              // 根据 columnIndex 选择对应的数据源
              let actualDataSource = trAttr.dataSource;
              if (shouldSplitData) {
                const pageColumnIndex = trAttr.columnIndex !== undefined && trAttr.columnIndex !== null
                  ? trAttr.columnIndex
                  : 0;
                actualDataSource = getPagedColumnDataSource(
                  trAttr.dataSource,
                  pageColumnIndex,
                  columnOffsets
                );
                console.log(`列 ${pageColumnIndex} 使用数据源: ${actualDataSource}`);
              } else if (trAttr.columnIndex !== undefined && trAttr.columnIndex !== null) {
                console.log(`列 ${trAttr.columnIndex} 使用原始数据源: ${actualDataSource}`);
              }

              const dataSet = dataObj[actualDataSource];

              // 根据 isFlatArray 标志决定如何获取数据列表
              let dataList;
              if (trAttr.isFlatArray) {
                // 平铺模式：数据源本身就是要遍历的数组
                dataList = dataSet || [];
              } else {
                // 嵌套模式：从数组第一条记录中获取子数组
                const mainKey = trAttr.mainKey;
                dataList = (dataSet && dataSet.length > 0) ? (dataSet[0][mainKey] || []) : [];
              }

              const minRows = trAttr.minRows || 0;

              // ============================
              // 检查是否为多列模式
              // ============================
              const hasMultipleColumns = trAttr.itemColumnIndices.some(idx => idx !== null && idx !== undefined);

              if (hasMultipleColumns) {
                // ============================
                // ========== 多列模式 =========
                // ============================
                // 找出所有不同的 columnIndex
                const uniqueColumnIndices = [...new Set(trAttr.itemColumnIndices.filter(idx => idx !== null && idx !== undefined))];
                console.log('多列模式，列索引:', uniqueColumnIndices);

                // 获取每列的数据
                const columnDataLists = {};
                for (const colIdx of uniqueColumnIndices) {
                  const colDataSource = getPagedColumnDataSource(
                    trAttr.dataSource,
                    colIdx,
                    columnOffsets
                  );
                  const colDataSet = dataObj[colDataSource];
                  if (trAttr.isFlatArray) {
                    columnDataLists[colIdx] = colDataSet || [];
                  } else {
                    const mainKey = trAttr.mainKey;
                    columnDataLists[colIdx] = (colDataSet && colDataSet.length > 0) ? (colDataSet[0][mainKey] || []) : [];
                  }
                  console.log(`列 ${colIdx} 数据源: ${colDataSource}, 数据量: ${columnDataLists[colIdx].length}`);
                }

                // 找出最大行数
                const maxDataLength = Math.max(...Object.values(columnDataLists).map(list => list.length), 0);
                const effectiveMinRows = Math.max(minRows, maxDataLength);
                console.log(`多列模式行数计算: minRows=${minRows}, maxDataLength=${maxDataLength}, effectiveMinRows=${effectiveMinRows}`);

                // 按行遍历生成数据
                for (let rowIdx = 0; rowIdx < effectiveMinRows; rowIdx++) {
                  const cloneTr = cloneDeep(tr);
                  cloneTr.tdList = [];

                  for (let i = 0; i < trAttr.itemKeys.length; i++) {
                    const path = trAttr.itemKeys[i];
                    const key = path.includes('.') ? path.split(".")[1] : path;
                    const td = trAttr.itemTds[i];
                    const cloneTd = cloneDeep(td);
                    const tdColumnIndex = trAttr.itemColumnIndices[i];

                    if (td.value[0] && key && tdColumnIndex !== null && tdColumnIndex !== undefined) {
                      // 根据该单元格的 columnIndex 获取对应数据
                      const tdDataList = columnDataLists[tdColumnIndex] || [];
                      const record = tdDataList[rowIdx];
                      if (record && record[key] !== undefined) {
                        cloneTd.value[0].control.value.push({
                          value: record[key] === null ? '' : record[key]
                        });
                      }
                    }

                    cloneTr.tdList.push(cloneTd);
                  }

                  colneTable.trList.push(cloneTr);
                }
              } else {
                // ============================
                // ========== 单列模式 =========
                // ============================
                // 遍历所有数据生成行
                for (const record of dataList) {
                  console.log("record", record);

                  const cloneTr = cloneDeep(tr);
                  cloneTr.tdList = [];

                  for (let i = 0; i < trAttr.itemKeys.length; i++) {
                    const path = trAttr.itemKeys[i];
                    // 根据是否为平铺模式决定如何获取字段名
                    const key = path.includes('.') ? path.split(".")[1] : path;
                    const td = trAttr.itemTds[i];
                    const cloneTd = cloneDeep(td);

                    if (td.value[0] && key) {
                      cloneTd.value[0].control.value.push({
                        value: record[key] === null ? '' : record[key]
                      });
                    }

                    cloneTr.tdList.push(cloneTd);
                  }

                  colneTable.trList.push(cloneTr);
                }

                // 填充空行
                if (minRows > 0 && dataList.length < minRows) {
                  const need = minRows - dataList.length;
                  for (let i = 0; i < need; i++) {
                    colneTable.trList.push(cloneDeep(tr));
                  }
                }
              }
            } else {
              // 静态行直接添加
              colneTable.trList.push(cloneDeep(tr));
            }
          }

          mainReList.push(colneTable);
        } else {
          mainReList.push(cloneDeep(item));
        }
      }

      return mainReList;
    };

    const mainReList = [];
    for (let pageIndex = 0; pageIndex < effectivePageCount; pageIndex++) {
      if (pageIndex > 0) {
        mainReList.push(cloneDeep(PAGE_BREAK_ELEMENT));
      }

      const columnOffsets = getColumnOffsetsForPage(paginationPlan.columnUsage, pageIndex);
      mainReList.push(...renderMainList(sourceMainList, columnOffsets));
    }

    tplData.main = mainReList;

    try {
      collapseMissingDatasetImages(tplData, dataObj);
    } catch (collapseError) {
      console.error('[imageCollapse] 空动态图片折叠失败:', collapseError);
    }

    // 替换二维码/条码
    traverse(tplData, replaceImage, dataObj, true);
    
    // 创建编辑器实例
    const editorOptions = editorData.options || editorData.option || {};
    const instance = new Editor(container, tplData, editorOptions);
    setControlValueList(instance, dataObj);
    instance.command.executeMode('print');
    
    return instance;
  };

  /**
   * 处理模板分组渲染
   * @param {Object} params - 渲染参数
   * @returns {Promise<void>}
   */
  const handleTemplateGroupsRender = async ({
    templateGroups,
    baseUrl,
    token,
    projectCode,
    editorContainer,
    mainId,
    searchParams = {},
    getTplTemplate,
    getDataSetData,
    setControlValueList,
    traverse,
    replaceImage
  }) => {
    console.log('开始渲染模板分组:', templateGroups, '主记录ID:', mainId);
    
    editorContainer.innerHTML = '';
    canvasInstanceMap.value = {};
    
    // 遍历每个模板
    for (const templateId in templateGroups) {
      const ids = templateGroups[templateId];
      
      console.log(`处理模板 ${templateId}，包含 ${ids.length} 个 id:`, ids);
      
      // 1. 获取模板配置
      const templateResponse = await getTplTemplate(templateId, baseUrl, token);
      if (!templateResponse || templateResponse.code !== 200) {
        console.error(`获取模板 ${templateId} 失败`);
        continue;
      }
      
      const dataSetId = templateResponse.data.dataSetId;
      const jsonContent = templateResponse.data.jsonContent;
      const editorData = JSON.parse(jsonContent);
      const maxRows = templateResponse.data.maxRows;
      const noneRows = templateResponse.data.noneRows;
      
      if (!dataSetId) {
        console.warn(`模板 ${templateId} 没有数据集ID`);
        continue;
      }
      
      // 2. 遍历每个 id，获取数据并渲染
      for (const itemId of ids) {
        console.log(`渲染 id: ${itemId}`);
        
        try {
          // 获取数据
          let dataObj = await getDataSetData(
            baseUrl,
            projectCode,
            dataSetId,
            buildDataSetQueryParams({
              dataSetId,
              templateId,
              mainId,
              itemId,
              searchParams
            }),
            token
          );
          
          if (!dataObj) {
            console.error(`获取 id ${itemId} 的数据失败`);
            continue;
          }
          
          console.log(`id ${itemId} 的数据:`, dataObj);
          
          // 3. 检查是否需要切换模板
          let shouldSwitchTemplate = false;
          let newTemplateId = null;
          let parsedMaxRowsConfig = null;
          
          // 总行数仅作为日志和无 datasetId 配置时的兼容兜底。
          const totalRows = getAllDataSetRowCount(dataObj);
          
          console.log('总数据行数:', totalRows);
          
          // 优先检查 noneRows 配置(数据为空时切换)
          const noneRowsConfig = parseTemplateRuleConfig(noneRows);
          if (noneRowsConfig) {
            const noneRowsCount = getRuleRowCount(dataObj, noneRowsConfig);
            console.log('noneRows 配置:', noneRowsConfig);
            console.log('noneRows 规则行数:', noneRowsCount);

            if (noneRowsCount === 0 && noneRowsConfig.autoGroup === true && noneRowsConfig.changeId) {
              shouldSwitchTemplate = true;
              newTemplateId = noneRowsConfig.changeId;
              console.log('数据行数为 0,切换到模板:', newTemplateId);
            }
          }
          
          // 解析 maxRows 配置
          parsedMaxRowsConfig = parseTemplateRuleConfig(maxRows);
          if (parsedMaxRowsConfig) {
            console.log('maxRows 配置:', parsedMaxRowsConfig);
          }

          const imageDataState = getDatasetImageDataState(
            editorData.data,
            dataObj,
            parsedMaxRowsConfig?.imageRule
          );
          const hasMissingImageData = imageDataState.hasImageBinding && !imageDataState.hasImageData;
          let effectiveGroupLine = getEffectiveGroupLine(parsedMaxRowsConfig, imageDataState);
          const initialPaginationPlan = effectiveGroupLine
            ? buildPaginationPlan(
                editorData.data?.main || [],
                dataObj,
                { groupLine: effectiveGroupLine },
                getDynamicRowAttrForPagination
              )
            : createNoPaginationPlan('none');
          console.log('maxRows 有效最大行数:', effectiveGroupLine || '未配置');
          console.log('[pagination] 原模板分页计划:', initialPaginationPlan);
          
          // 检查是否需要切换模板
          if (!shouldSwitchTemplate && parsedMaxRowsConfig) {
            const maxRowsCount = getRuleRowCount(dataObj, parsedMaxRowsConfig);
            console.log('maxRows 规则行数:', maxRowsCount);

            if (parsedMaxRowsConfig.autoGroup === true && effectiveGroupLine && parsedMaxRowsConfig.changeId) {
              if (hasMissingImageData && effectiveGroupLine !== Number(parsedMaxRowsConfig.groupLine)) {
                console.log('动态图片缺值，最大行数从', parsedMaxRowsConfig.groupLine, '调整为', effectiveGroupLine);
              } else {
                console.log('配置的最大行数:', effectiveGroupLine);
              }
              
              if (maxRowsCount > 0 && initialPaginationPlan.pageCount > 1) {
                shouldSwitchTemplate = true;
                newTemplateId = parsedMaxRowsConfig.changeId;
                console.log('分页计划超过一页,切换到模板:', newTemplateId, initialPaginationPlan);
              }
            }
          }
          
          // 4. 如果需要切换模板，重新获取新模板
          let finalEditorData = editorData;
          let splitConfig = null;
          
          if (shouldSwitchTemplate && newTemplateId) {
            const newTemplateResponse = await getTplTemplate(newTemplateId, baseUrl, token);
            if (newTemplateResponse && newTemplateResponse.code === 200) {
              const newJsonContent = newTemplateResponse.data.jsonContent;
              finalEditorData = JSON.parse(newJsonContent);
              let switchTemplateMaxRowsConfig = parsedMaxRowsConfig;
              if (newTemplateResponse.data.maxRows) {
                try {
                  switchTemplateMaxRowsConfig = typeof newTemplateResponse.data.maxRows === 'string'
                    ? parseTemplateRuleConfig(newTemplateResponse.data.maxRows)
                    : newTemplateResponse.data.maxRows;
                  console.log('切换模板 maxRows 配置:', switchTemplateMaxRowsConfig);
                } catch (error) {
                  console.error('解析切换模板 maxRows 配置失败:', error);
                }
              }
              const switchImageDataState = getDatasetImageDataState(
                finalEditorData.data,
                dataObj,
                switchTemplateMaxRowsConfig?.imageRule
              );
              const switchHasMissingImageData = switchImageDataState.hasImageBinding && !switchImageDataState.hasImageData;
              const switchEffectiveGroupLine = getEffectiveGroupLine(
                switchTemplateMaxRowsConfig,
                switchImageDataState
              ) || effectiveGroupLine;
              const switchPaginationPlan = switchEffectiveGroupLine
                ? buildPaginationPlan(
                    finalEditorData.data?.main || [],
                    dataObj,
                    { groupLine: switchEffectiveGroupLine },
                    getDynamicRowAttrForPagination
                  )
                : createNoPaginationPlan('none');
              if (switchHasMissingImageData && switchEffectiveGroupLine !== Number(switchTemplateMaxRowsConfig?.groupLine)) {
                console.log('切换模板动态图片缺值，最大行数调整为:', switchEffectiveGroupLine);
              }
              if (switchEffectiveGroupLine) {
                effectiveGroupLine = switchEffectiveGroupLine;
              }
              splitConfig = switchEffectiveGroupLine
                ? { groupLine: switchEffectiveGroupLine }
                : null;
              console.log('传递给新模板的裁剪配置:', splitConfig, switchPaginationPlan);
              console.log('已切换到新模板:', newTemplateId);
            }
          } else {
            splitConfig = effectiveGroupLine
              ? { groupLine: effectiveGroupLine }
              : null;
            console.log('原模板裁剪配置:', splitConfig, initialPaginationPlan);
          }
          
          // 6. 为每个 id 创建独立的容器
          const canvasDiv = document.createElement('div');
          canvasDiv.className = `canvas-editor-item canvas-editor-${itemId}`;
          canvasDiv.style.cssText = 'margin-bottom: 20px; border: 1px solid #e4e7ed; padding: 10px;';
          editorContainer.appendChild(canvasDiv);
          
          // 7. 渲染模板到独立容器
          const instance = await renderTemplateToContainer(
            cloneDeep(finalEditorData),
            dataObj,
            canvasDiv,
            setControlValueList,
            traverse,
            replaceImage,
            splitConfig
          );
          
          // 8. 保存 id → canvas 实例的映射
          if (instance) {
            canvasInstanceMap.value[itemId] = {
              instance,
              canvas: canvasDiv.querySelector('canvas'),
              templateId: shouldSwitchTemplate && newTemplateId ? newTemplateId : templateId,
              printOption: getTemplatePrintOption(finalEditorData)
            };
            console.log(`已保存 id ${itemId} 的 canvas 实例`);
          }
          
        } catch (error) {
          console.error(`渲染 id ${itemId} 失败:`, error);
        }
      }
    }
    
    console.log('所有模板渲染完成，canvas 实例映射:', canvasInstanceMap.value);
    // ElMessage.success(`成功渲染 ${Object.keys(canvasInstanceMap.value).length} 个样本`);
  };

  /**
   * 清理所有编辑器实例
   */
  const cleanupInstances = () => {
    for (const id in canvasInstanceMap.value) {
      try {
        canvasInstanceMap.value[id].instance?.destroy?.();
      } catch (error) {
        console.warn(`销毁编辑器实例 ${id} 失败:`, error);
      }
    }
    canvasInstanceMap.value = {};
  };

  return {
    canvasInstanceMap,
    isDynamicTr,
    dynamicTrAttr,
    renderTemplateToContainer,
    handleTemplateGroupsRender,
    cleanupInstances
  };
}
