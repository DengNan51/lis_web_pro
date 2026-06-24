export const MAX_AUTO_RENDER_PAGES = 2;

export const PAGE_BREAK_ELEMENT = {
  type: 'pageBreak',
  value: '\n'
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

export const getColumnPaginationPlan = (
  mainList,
  dataObj,
  groupLine,
  getDynamicRowAttr
) => {
  if (!groupLine || !Array.isArray(mainList)) {
    return { pageCount: 1, columnUsage: {} };
  }

  const columnUsage = {};

  for (const item of mainList) {
    if (item.type !== 'table' || item.extension?.extend?.dynamicTableConfig?.isDynamic) {
      continue;
    }

    for (const tr of item.trList || []) {
      const trAttr = typeof getDynamicRowAttr === 'function' ? getDynamicRowAttr(tr) : null;
      const uniqueColumnIndices = [
        ...new Set((trAttr?.itemColumnIndices || []).filter((idx) => idx !== null && idx !== undefined))
      ];

      if (!trAttr?.dataSource || uniqueColumnIndices.length === 0) {
        continue;
      }

      const maxColumnIndex = Math.max(...uniqueColumnIndices);
      columnUsage[trAttr.dataSource] = Math.max(
        columnUsage[trAttr.dataSource] || 0,
        maxColumnIndex + 1
      );
    }
  }

  let pageCount = 1;

  for (const dataSource in columnUsage) {
    if (!Object.prototype.hasOwnProperty.call(columnUsage, dataSource)) {
      continue;
    }

    const dataList = dataObj?.[dataSource];
    if (!Array.isArray(dataList) || dataList.length === 0) {
      continue;
    }

    const totalColumns = Math.ceil(dataList.length / groupLine);
    const columnsPerPage = columnUsage[dataSource];
    if (!columnsPerPage) {
      continue;
    }

    pageCount = Math.max(pageCount, Math.ceil(totalColumns / columnsPerPage));
  }

  return {
    pageCount,
    columnUsage
  };
};
