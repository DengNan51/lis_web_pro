export const MAX_AUTO_RENDER_PAGES = 4;

export const PAGE_BREAK_ELEMENT = {
  type: 'pageBreak',
  value: '\n'
};

export const toPositiveInteger = (value) => {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) && numberValue > 0 ? Math.floor(numberValue) : null;
};

export const getPagedColumnDataSource = (dataSource, columnIndex, columnOffsets = {}) => {
  const offset = columnOffsets[dataSource] || 0;
  return `${dataSource}_col${offset + columnIndex}`;
};

export const getColumnOffsetsForPage = (columnUsage, pageIndex) => {
  const offsets = {};

  for (const dataSource in columnUsage) {
    if (!Object.prototype.hasOwnProperty.call(columnUsage, dataSource)) {
      continue;
    }
    offsets[dataSource] = columnUsage[dataSource] * pageIndex;
  }

  return offsets;
};

export const createNoPaginationPlan = (reason = 'none') => ({
  reason,
  rowsPerColumn: null,
  columnsPerPage: 1,
  rowsPerPage: null,
  pageCount: 1,
  pages: [{ pageIndex: 0, columns: [] }],
  columnUsage: {},
  dataSources: {}
});

export const splitArrayIntoColumns = (arr, groupLine) => {
  const columns = Math.ceil(arr.length / groupLine);
  const slices = [];

  for (let col = 0; col < columns; col++) {
    const start = col * groupLine;
    const end = Math.min(start + groupLine, arr.length);
    slices.push(arr.slice(start, end));
  }

  return slices;
};

export const splitDatasetByColumns = (dataset, groupLine, mainKeys = []) => {
  if (!Array.isArray(dataset)) {
    return [];
  }

  if (mainKeys.length > 0 && dataset.length > 0 && dataset[0] && typeof dataset[0] === 'object') {
    const sourceRecord = dataset[0];
    const nestedLengths = mainKeys
      .map((key) => Array.isArray(sourceRecord[key]) ? sourceRecord[key].length : 0)
      .filter((length) => length > 0);
    const columns = nestedLengths.length > 0 ? Math.ceil(Math.max(...nestedLengths) / groupLine) : 0;

    return Array.from({ length: columns }, (_, col) => {
      const start = col * groupLine;
      const end = start + groupLine;
      return [{
        ...sourceRecord,
        ...Object.fromEntries(mainKeys.map((key) => [
          key,
          Array.isArray(sourceRecord[key]) ? sourceRecord[key].slice(start, end) : sourceRecord[key]
        ]))
      }];
    });
  }

  return splitArrayIntoColumns(dataset, groupLine);
};

export const splitDataForColumns = (dataObj, paginationPlan) => {
  const result = { ...dataObj };

  for (const dataSource in paginationPlan?.dataSources || {}) {
    if (!Object.prototype.hasOwnProperty.call(paginationPlan.dataSources, dataSource)) {
      continue;
    }

    const sourcePlan = paginationPlan.dataSources[dataSource];
    const sourceDataset = dataObj?.[dataSource];
    const slices = splitDatasetByColumns(
      sourceDataset,
      paginationPlan.rowsPerColumn,
      sourcePlan.mainKeys || []
    );

    slices.forEach((slice, col) => {
      result[`${dataSource}_col${col}`] = slice;
    });

    console.log(`[pagination] 数据集 ${dataSource} 裁剪为 ${slices.length} 列`, sourcePlan);
  }

  return result;
};

const collectDynamicRowSources = (mainList, getDynamicRowAttr) => {
  const sourceMap = {};

  for (const item of mainList || []) {
    if (item.type !== 'table' || item.extension?.extend?.dynamicTableConfig?.isDynamic) {
      continue;
    }

    for (const tr of item.trList || []) {
      const trAttr = typeof getDynamicRowAttr === 'function' ? getDynamicRowAttr(tr) : null;
      if (!trAttr?.dataSource) {
        continue;
      }

      const uniqueColumnIndices = [
        ...new Set((trAttr.itemColumnIndices || []).filter((idx) => idx !== null && idx !== undefined))
      ];
      const sourceInfo = sourceMap[trAttr.dataSource] || {
        columnsPerPage: 0,
        mainKeys: new Set(),
        isFlatArray: Boolean(trAttr.isFlatArray)
      };
      const columnsPerRow = uniqueColumnIndices.length > 0
        ? Math.max(...uniqueColumnIndices) + 1
        : 1;

      sourceInfo.columnsPerPage = Math.max(sourceInfo.columnsPerPage, columnsPerRow);
      sourceInfo.isFlatArray = sourceInfo.isFlatArray || Boolean(trAttr.isFlatArray);

      if (!trAttr.isFlatArray && trAttr.mainKey) {
        sourceInfo.mainKeys.add(trAttr.mainKey);
      }

      sourceMap[trAttr.dataSource] = sourceInfo;
    }
  }

  return sourceMap;
};

const getNestedDataLength = (dataset, mainKeys = []) => {
  if (!Array.isArray(dataset) || dataset.length === 0) {
    return 0;
  }

  if (mainKeys.length === 0) {
    return dataset.length;
  }

  const sourceRecord = dataset[0];
  if (!sourceRecord || typeof sourceRecord !== 'object') {
    return 0;
  }

  const lengths = mainKeys
    .map((key) => Array.isArray(sourceRecord[key]) ? sourceRecord[key].length : 0)
    .filter((length) => length > 0);

  return lengths.length > 0 ? Math.max(...lengths) : 0;
};

const estimateAutoRowsPerColumn = (mainList, fallbackRowsPerColumn, getDynamicRowAttr) => {
  const dynamicRows = [];

  for (const item of mainList || []) {
    if (item.type !== 'table') {
      continue;
    }

    for (const tr of item.trList || []) {
      const trAttr = typeof getDynamicRowAttr === 'function' ? getDynamicRowAttr(tr) : null;
      if (trAttr?.dataSource) {
        dynamicRows.push(tr);
      }
    }
  }

  const dynamicRow = dynamicRows[0];
  if (!dynamicRow) {
    return fallbackRowsPerColumn;
  }

  const rowHeight = toPositiveInteger(dynamicRow.height) || 30;
  const dynamicTable = (mainList || []).find((item) =>
    item.type === 'table' && (item.trList || []).some((tr) => tr === dynamicRow)
  );
  const fixedRowsHeight = (dynamicTable?.trList || [])
    .filter((tr) => {
      const trAttr = typeof getDynamicRowAttr === 'function' ? getDynamicRowAttr(tr) : null;
      return !trAttr?.dataSource;
    })
    .reduce((sum, tr) => sum + (toPositiveInteger(tr.height) || rowHeight), 0);
  const estimatedContentHeight = 720;
  const availableHeight = Math.max(rowHeight, estimatedContentHeight - fixedRowsHeight);

  return Math.max(1, Math.floor(availableHeight / rowHeight));
};

export const buildPaginationPlan = (
  mainList,
  dataObj,
  splitConfig = null,
  getDynamicRowAttr
) => {
  if (!Array.isArray(mainList)) {
    return createNoPaginationPlan('none');
  }

  const configuredRowsPerColumn = toPositiveInteger(splitConfig?.groupLine);
  const sources = collectDynamicRowSources(mainList, getDynamicRowAttr);

  if (Object.keys(sources).length === 0) {
    return createNoPaginationPlan('none');
  }

  const autoRowsPerColumn = configuredRowsPerColumn
    ? null
    : estimateAutoRowsPerColumn(mainList, null, getDynamicRowAttr);
  const rowsPerColumn = configuredRowsPerColumn || autoRowsPerColumn;

  if (!rowsPerColumn) {
    return createNoPaginationPlan('none');
  }

  const reason = configuredRowsPerColumn ? 'configured' : 'auto-fit';
  const columnUsage = {};
  const dataSources = {};
  let maxPageCount = 1;
  let maxColumnsPerPage = 1;

  for (const dataSource in sources) {
    if (!Object.prototype.hasOwnProperty.call(sources, dataSource)) {
      continue;
    }

    const sourceInfo = sources[dataSource];
    const mainKeys = [...sourceInfo.mainKeys];
    const totalRows = getNestedDataLength(dataObj?.[dataSource], mainKeys);
    const columnsPerPage = sourceInfo.columnsPerPage || 1;
    if (!columnsPerPage) {
      continue;
    }

    const rowsPerPage = rowsPerColumn * columnsPerPage;
    const pageCount = totalRows > 0 ? Math.ceil(totalRows / rowsPerPage) : 1;

    columnUsage[dataSource] = columnsPerPage;
    dataSources[dataSource] = {
      totalRows,
      columnsPerPage,
      rowsPerPage,
      mainKeys,
      isFlatArray: sourceInfo.isFlatArray
    };

    maxColumnsPerPage = Math.max(maxColumnsPerPage, columnsPerPage);
    maxPageCount = Math.max(maxPageCount, pageCount);
  }

  if (maxPageCount <= 1) {
    return {
      ...createNoPaginationPlan('none'),
      rowsPerColumn,
      columnsPerPage: maxColumnsPerPage,
      rowsPerPage: rowsPerColumn * maxColumnsPerPage,
      columnUsage,
      dataSources
    };
  }

  const pages = Array.from({ length: maxPageCount }, (_, pageIndex) => ({
    pageIndex,
    columns: Array.from({ length: maxColumnsPerPage }, (_, columnIndex) => ({
      columnIndex,
      start: (pageIndex * maxColumnsPerPage + columnIndex) * rowsPerColumn,
      end: (pageIndex * maxColumnsPerPage + columnIndex + 1) * rowsPerColumn
    }))
  }));

  return {
    reason,
    rowsPerColumn,
    columnsPerPage: maxColumnsPerPage,
    rowsPerPage: rowsPerColumn * maxColumnsPerPage,
    pageCount: maxPageCount,
    pages,
    columnUsage,
    dataSources
  };
};

export const getColumnPaginationPlan = (
  mainList,
  dataObj,
  groupLine,
  getDynamicRowAttr
) => {
  const plan = buildPaginationPlan(
    mainList,
    dataObj,
    groupLine ? { groupLine } : null,
    getDynamicRowAttr
  );

  if (plan.pageCount <= 1) {
    return {
      pageCount: 1,
      columnUsage: plan.columnUsage || {}
    };
  }

  return {
    pageCount: plan.pageCount,
    columnUsage: plan.columnUsage
  };
};
