import { ref } from "vue";

// 变更日志值转换：把空值统一成空字符串，保留 0 这种有效值
const getChangeLogValue = (value) => {
  if (value || value == 0) return value;
  return "";
};

// 通用变更日志 hook：通过字段配置生成新增、编辑、删除日志
export const useChangeLogs = (options = {}) => {
  const {
    fields = [],
    targetIdField = "id",
    targetIdBuilder = null,
    title = "数据",
    addSummary = "新增数据",
    updateSummary = "修改数据",
    deleteSummary = "删除数据",
    buildTitle = null
  } = options;

  // 预留的日志状态容器，方便后续需要缓存或调试时扩展
  const changeLogs = ref([]);

  // 变更日志目标标识：优先使用自定义构造器，其次用指定字段
  const getChangeLogTargetId = (row) => {
    if (targetIdBuilder) return targetIdBuilder(row);
    return row?.[targetIdField] || "";
  };

  // 新增日志：记录新增行的非空字段内容
  const buildAddChangeLog = (row) => {
    const changes = fields
      .map((item) => {
        const after = getChangeLogValue(row?.[item.field]);
        if (!after && after != 0) return null;
        return {
          field: item.field,
          label: item.label,
          before: "",
          after: after
        };
      })
      .filter(Boolean);

    if (!changes.length) return null;

    return {
      action: "add",
      title: buildTitle ? buildTitle("add", row) : `新增${title}`,
      targetId: getChangeLogTargetId(row),
      summary: addSummary,
      changes: changes
    };
  };

  // 编辑日志：只记录当前行和原始行之间真正发生变化的字段
  const buildUpdateChangeLog = (currentRow, originalRow) => {
    const changes = fields
      .map((item) => {
        const before = getChangeLogValue(originalRow?.[item.field]);
        const after = getChangeLogValue(currentRow?.[item.field]);
        if (before == after) return null;
        return {
          field: item.field,
          label: item.label,
          before: before,
          after: after
        };
      })
      .filter(Boolean);

    if (!changes.length) return null;

    return {
      action: "update",
      title: buildTitle ? buildTitle("update", currentRow) : `编辑${title}`,
      targetId: getChangeLogTargetId(currentRow),
      summary: `${updateSummary}${changes.length}个字段`,
      changes: changes
    };
  };

  // 删除日志：记录被删除行的关键信息和删除前快照
  const buildDeleteChangeLog = (row) => {
    const changes = fields
      .map((item) => {
        const before = getChangeLogValue(row?.[item.field]);
        if (!before && before != 0) return null;
        return {
          field: item.field,
          label: item.label,
          before: before,
          after: ""
        };
      })
      .filter(Boolean);

    if (!changes.length) return null;

    return {
      action: "delete",
      title: buildTitle ? buildTitle("delete", row) : `删除${title}`,
      targetId: getChangeLogTargetId(row),
      summary: deleteSummary,
      changes: changes
    };
  };

  // 保存日志组装：根据当前表格和原始快照生成保存请求需要的 changeLogs
  const buildChangeLogs = (tableData, originalData) => {
    const logs = [];
    tableData.forEach((currentItem) => {
      if (currentItem._isNew) {
        const newItem = { ...currentItem };
        delete newItem._isNew;
        delete newItem.rowNo;
        const addChangeLog = buildAddChangeLog(newItem);
        if (addChangeLog) {
          logs.push(addChangeLog);
        }
        return;
      }

      const originalItem = originalData.find((orig) => orig[targetIdField] === currentItem[targetIdField]);
      if (!originalItem) {
        return;
      }

      const updateChangeLog = buildUpdateChangeLog(currentItem, originalItem);
      if (updateChangeLog) {
        logs.push(updateChangeLog);
      }
    });
    changeLogs.value = logs;
    return logs;
  };

  // 删除日志组装：根据当前行生成删除请求需要的 changeLogs
  const buildDeleteLogs = (row) => {
    const logs = [];
    const deleteChangeLog = buildDeleteChangeLog(row);
    if (deleteChangeLog) {
      logs.push(deleteChangeLog);
    }
    changeLogs.value = logs;
    return logs;
  };

  return {
    changeLogs,
    buildChangeLogs,
    buildDeleteLogs
  };
};
