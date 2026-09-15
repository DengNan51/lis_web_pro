<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 13:40:00
 * @Description: 采样窗口弹窗组件
-->
<template>
  <el-dialog v-model="visible" title="采样窗口" width="1200px" :close-on-click-modal="false" destroy-on-close @close="handleClose">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center justify-center gap-3 mb-4 pt-2">
      <el-select v-model="query.visitType" placeholder="请选择就诊类型" class="w-[140px] !h-[45px]" size="large">
        <el-option v-for="item in visitTypes" :key="item.code" :label="item.name" :value="item.code" />
      </el-select>
      <el-input v-model="query.keyword" placeholder="请输入或扫描申请单号" clearable class="w-[680px] h-[45px]" size="large" @keyup.enter="handleSearch">
        <template #prefix>
          <el-icon>
            <Search />
          </el-icon>
        </template>
        <template #append>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </template>
      </el-input>
      <el-button type="primary" size="large" @click="handleConfirmBarcode" class="h-[45px]" v-show="getBusinessPermissionValueByVisitType(businessPermission.qcl_001, query.visitType) != '0'">确认条码</el-button>
      <el-button type="primary" size="large" @click="handleConfirmSample" class="h-[45px]">确认采样</el-button>
    </div>

    <!-- 表格区域 -->
    <div class="h-[660px] overflow-hidden">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi" :row-style="getRowStyle" :is-show-selection="true" :highlight-selection="true" :index-type="false" :empty-description="emptyDescription" @handleSelectionChange="handleSelectionChange">
        <template #sampleTubeName="{ row }">
          <el-tag class="w-full" :color="row.sampleTubeColor" style="color: #fff" :hit="false">{{ row.sampleTubeName }}</el-tag>
        </template>
      </ShowTable>
    </div>

    <!-- PDF打印组件 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />
  </el-dialog>
</template>

<script setup>
import { ref, reactive, nextTick, watch } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import { ybcj_getTableListByBarcode, ybcj_confirmBarcode_qrtm, ybcj_confirmSample_qrcy, ybcj_getSampleCollectionInfo } from "@/api/server/ybcj/ybcj.js";
import { getPrintConfigApi } from "@/api/server/print";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import { getBusinessPermissionValueByVisitType, getCurrentUserVisitTypeDefault, useBusinessPermission, useCurrentUserVisitTypes } from "@/hooks/useDicts";

const { businessPermission } = useBusinessPermission(["qcl_001"]);
const { visitTypes } = useCurrentUserVisitTypes();

// 使用通用的 PDF 打印 Hook
const { pdfViewerRef: printViewerRef, pdfPrintConfig, printBarcodeByVisitType, handlePdfReady, handlePdfError } = usePdfPrint();

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: handlePdfReady,
  onError: handlePdfError
};

const visible = ref(false);
const tableRef = ref();
const selectedRows = ref([]);
const currentIds = ref([]);
const hasSearched = ref(false);
const emptyDescription = ref("暂无数据");

const query = reactive({
  keyword: "",
  visitType: ""
});

// 就诊类型加载完成后优先选择接口标记的默认项，没有默认项时选择第一项
watch(visitTypes, (newVisitTypes) => {
  if (newVisitTypes.length > 0 && !query.visitType) {
    query.visitType = getCurrentUserVisitTypeDefault(newVisitTypes);
  }
}, { flush: "sync" });

const columns = [
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "patientSexName", label: "性别", minWidth: 100 },
  { prop: "age", label: "年龄", minWidth: 60 },
  { prop: "sampleTubeName", label: "分管类型", minWidth: 100 },
  { prop: "sampeVolume", label: "采样量提示", minWidth: 120 },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "appliedItems", label: "申请项目", minWidth: 150, showOverflowTooltip: true }
];

const emits = defineEmits(["success"]);
const handleClose = () => {
  emits("success");
};

// 行样式函数 - 根据状态设置背景色
const getRowStyle = ({ row }) => {
  if (row.cancelSampleTime) return { color: "#8B8B8B" }; // 已取消

  const styles = {
    10: { color: "#E37318" }, // 打印失败
    2: { color: "#2BA471" }, // 条码已确认
    9: { color: "#D54941" } // 条码作废
  };
  return styles[row.status] || {};
};
// 打开弹窗
const openDialog = (ids) => {
  currentIds.value = ids || [];
  visible.value = true;
  hasSearched.value = false;
  emptyDescription.value = "暂无数据";

  // 重置查询条件
  query.keyword = "";
  nextTick(() => {
    tableRef.value.tableData = [];
  });
};

const getListApi = async () => {
  const res = await ybcj_getTableListByBarcode({
    barCode: query.keyword,
    visitType: query.visitType
  });

  return res;
};

// 仅刷新采样窗口表格，不触发自动打印。
// handleSearch 内包含“查询后自动打印”逻辑，打印成功后若复用 handleSearch 会再次进入打印流程，形成循环打印。
const refreshCurrentTable = async () => {
  selectedRows.value = [];
  hasSearched.value = true;

  await tableRef.value?.getList({}, true);

  // 刷新后的空状态也需要同步更新，否则打印后数据被后端移出当前查询结果时，弹窗仍可能显示旧提示。
  if (hasSearched.value && tableRef.value?.tableData && tableRef.value.tableData.length == 0) {
    emptyDescription.value = "患者当日无申请信息";
  } else {
    emptyDescription.value = "暂无数据";
  }

  await nextTick();

  // 保持采样窗口既有体验：查询/刷新后默认勾选当前表格数据，方便继续确认条码或确认采样。
  tableRef.value?.elTableRef?.toggleAllSelection();
  selectedRows.value = tableRef.value?.elTableRef?.getSelectionRows() || [];
};

// 重打条码
const handle_zdzb = async (data) => {
  // 如果传入了数据参数，使用传入的数据；否则使用选中的行数据
  const rowsToProcess = data;

  if (!rowsToProcess || !rowsToProcess.length) {
    return;
  }

  // 过滤出未打印的数据（printFlag 为 0）
  const unprintedRows = rowsToProcess.filter((row) => row.printFlag === 0);

  if (unprintedRows.length === 0) {
    console.log("条码数据都是已打印的");
    return;
  }

  try {
    // 获取打印配置（不包含 templateId）
    const res = await getPrintConfigApi();

    const baseConfig = {
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode
    };

    // 使用 Hook 提供的按 visitType 分类打印方法，打印份数由每行 printNum 控制。
    // printBarcodeByVisitType 会等待所有 printNum 批次完成；返回 null 表示未真正进入打印成功流程。
    const printResult = await printBarcodeByVisitType(unprintedRows, baseConfig);
    if (!printResult) return;

    await refreshCurrentTable();
    emits("success");
  } catch (error) {
    console.error("打印条码失败:", error);
  }
};

const handleSearch = async () => {
  // 查询前必须输入申请单号/条码
  if (!query.keyword) {
    ElMessage.warning("请输入或扫描申请单号");
    return;
  }
  // 先同步 HIS 申请单信息，等待接口返回后再执行后续查询
  await ybcj_getSampleCollectionInfo({
    visitNo: query.keyword,
    visitType: query.visitType
  });
  await refreshCurrentTable();

  // 在数据加载完成后，调用打印逻辑
  if (tableRef.value?.tableData && tableRef.value.tableData.length > 0) {
    await handle_zdzb(tableRef.value.tableData);
  }
  // query.keyword = "";
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 通用操作处理（抽取公共逻辑）
const handleOperation = async (operationName, apiFunction, options = {}) => {
  const { requireSingle = true, successMessage = "操作成功" } = options;

  if (!selectedRows.value?.length) {
    ElMessage.warning("请选择要操作的数据");
    return;
  }

  if (requireSingle && selectedRows.value?.length === 0) {
    ElMessage.warning("请选择要操作的数据");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.id);
    await apiFunction(ids);
    ElMessage.success(successMessage);
    handleSearch();
  } catch (error) {
    console.error(`${operationName}失败:`, error);
  }
};

const handleConfirmBarcode = () => handleOperation("确认条码", ybcj_confirmBarcode_qrtm, { successMessage: "确认条码成功" });

const handleConfirmSample = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择要确认的记录");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.id);
    await ybcj_confirmSample_qrcy({ ids });
    ElMessage.success("确认采样成功");
    visible.value = false;
    emits("success");
    handleSearch();
  } catch (error) {
    console.error("确认采样失败:", error);
    // ElMessage.error(error?.message || "确认采样失败");
  }
};

defineExpose({
  openDialog
});
</script>

<style scoped lang="scss">
:deep(.el-dialog__header) {
  background-color: #f5f5f5;
  padding: 12px 20px;
  border-bottom: 1px solid #e5e7eb;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

/* 搜索框样式 */
:deep(.el-input__wrapper) {
  background-color: #fff;
  box-shadow: none;
  border-radius: 10px 0 0 10px;
  border: none;
  padding-left: 20px;
}

:deep(.el-input__inner) {
  color: #333;
  font-size: 15px;
}

:deep(.el-input__inner::placeholder) {
  color: #c0c4cc;
  font-size: 15px;
}

:deep(.el-input__prefix) {
  color: #999;
  font-size: 18px;
  margin-right: 8px;
}

/* 搜索框右侧按钮组 */
:deep(.el-input-group__append) {
  background-color: #4361ee;
  border: none;
  border-radius: 0 10px 10px 0;
  padding: 0;
  box-shadow: none;
}

:deep(.el-input-group__append .el-button) {
  background-color: #4361ee;
  border: none;
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  margin: 0;
  padding: 0 30px;
  height: 100%;
  border-radius: 0 10px 10px 0;
}

:deep(.el-input-group__append .el-button:hover) {
  background-color: #5771f0;
}

/* 整个搜索框容器阴影 */
:deep(.el-input--large, .el-select--large) {
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.08);
  border-radius: 10px;
}

/* 按钮样式 */
:deep(.el-button--primary) {
  background-color: #4361ee;
  border-color: #4361ee;
  font-weight: 500;
  padding: 0 28px;
  border-radius: 10px;
  box-shadow: 0 2px 8px 0 rgba(67, 97, 238, 0.2);
  font-size: 16px;
  border: none;
}

:deep(.el-button--primary:hover) {
  background-color: #5771f0;
  border-color: #5771f0;
  box-shadow: 0 4px 12px 0 rgba(67, 97, 238, 0.3);
}

/* 表格样式优化 */
:deep(.el-table) {
  background: #fff;
  border: 1px solid #e5e6eb;
}

:deep(.el-table__header-wrapper) {
  background: #f9fafb;
}

:deep(.el-table th) {
  background-color: #f9fafb;
  //color: #333;
  font-weight: 600;
  font-size: 14px;
  border-bottom: 1px solid #e5e6eb;
}

:deep(.el-table td) {
  border-bottom: 1px solid #f2f3f5;
  //color: #606266;
  font-size: 14px;
}

:deep(.el-table__body tr:hover > td) {
  background-color: #f9fafb;
}

:deep(.el-select__wrapper.el-tooltip__trigger.el-tooltip__trigger) {
  height: 50px;
  border-radius: 10px;
}
</style>
