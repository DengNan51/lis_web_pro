<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 未采样页面
 * 
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden relative"
    :style="{ backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }">
    <!-- 顶部搜索区域 - 居中布局 -->
    <div class="flex items-center justify-center pt-[70px] pb-[58px]">
      <el-select v-model="query.visitType" placeholder="请选择就诊类型" class="w-[140px] !h-[50px] mr-3" size="large" @change="handleSearch">
        <el-option v-for="item in visitTypes" :key="item.code" :label="item.name" :value="item.code" />
      </el-select>
      <el-date-picker v-model="query.date" type="date" placeholder="请选择日期" value-format="YYYY-MM-DD"
        class="w-[140px] !h-[50px]" size="large" @change="handleSearch" />
      <el-input v-model="query.keyword" placeholder="请输入条码号/姓名" clearable class="w-[450px] h-[50px] ml-[12px] mr-[12px]"
        @keyup.enter="handleSearch" size="large">
        <template #prefix>
          <el-icon>
            <Search />
          </el-icon>
        </template>
        <template #append>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </template>
      </el-input>
      <el-button type="primary" size="large" @click="handle_qrtm" class="h-[50px]"
        v-show="getBusinessPermissionValueByVisitType(businessPermission.qcl_001, query.visitType) != '0'">确认条码</el-button>
      <el-button type="primary" size="large" @click="handle_qrcc" class="h-[50px]">确认采样</el-button>
      <el-button type="primary" size="large" @click="handle_zdzb" class="h-[50px]">重打条码</el-button>
    </div>

    <!-- 表格区域 - 白色卡片 -->
    <div class="h-[540px] overflow-hidden w-[1272px] ml-auto mr-auto p-[16px] bg-white/80 flex flex-col rounded-[12px]">
      <!-- 统计信息 -->
      <div class="flex items-center justify-between mb-[14px]">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2" v-for="(item, index) in tagCount" :key="index">
            <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
            <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
          </div>
        </div>

        <div class="flex items-center gap-[24px]">
          <div v-for="i in colorTag" class="flex items-center gap-[8px]">
            <div class="w-[3px] h-[12px]" :style="{ background: i.color }"></div>
            <div class="text-1" :style="{ color: i.color }">{{ i.text }}</div>
          </div>
        </div>
      </div>

      <!-- 表格区域 -->
      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false"
          :get-list-api="getListApi" :is-show-selection="true" :highlight-selection="true" :index-type="true"
          @handleSelectionChange="handleSelectionChange" :row-style="getRowStyle">
          <template #sampleTubeName="{ row }">
            <el-tag class="w-full" :color="row.sampleTubeColor" style="color: #fff" :hit="false">{{ row.sampleTubeName
            }}</el-tag>
          </template>
          <template #labApplyItems="{ row }">
            <el-tooltip placement="top-start" trigger="hover" :popper-style="{ width: '300px' }" popper-class="lab-apply-items-popover">
              <span class="block truncate">{{ row.labApplyItems || "-" }}</span>
              <template #content>
                <div v-if="Array.isArray(row.labApplyItemPrices) && row.labApplyItemPrices.length" class="flex flex-col gap-[4px]">
                  <div v-for="(item, index) in row.labApplyItemPrices" :key="`${item.itemHisName || row.labApplyItems}-${index}`" class="w-full flex items-center justify-between gap-[16px]">
                    <span>医嘱项目：{{ item.itemHisName || "-" }}</span>
                    <span class="shrink-0 ml-3">金额：{{ item.amount ?? "-" }}</span>
                  </div>
                </div>
                <span v-else>{{ row.labApplyItems || "-" }}</span>
              </template>
            </el-tooltip>
          </template>
        </ShowTable>
      </div>
    </div>

    <!-- 条码打印 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick, watch } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { ybcj_getTableListByBarcode, ybcj_confirmBarcode_qrtm, ybcj_confirmSample_qrcy, ybcj_statisticsCount, ybcj_getSampleCollectionInfo } from "@/api/server/ybcj/ybcj.js";
import bgImage from "@/assets/image/ybcj_view/ybcj_bg.png";
import dayjs from "dayjs";
import { getPrintConfigApi } from "@/api/server/print";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import { getBusinessPermissionValueByVisitType, getCurrentUserVisitTypeDefault, useBusinessPermission, useCurrentUserVisitTypes } from "@/hooks/useDicts";
const { businessPermission } = useBusinessPermission(["qcl_001"]);
const { visitTypes } = useCurrentUserVisitTypes();

const tableRef = ref();
const selectedRows = ref([]);

const query = reactive({
  date: dayjs().format("YYYY-MM-DD"),
  keyword: "",
  visitType: ""
});

// 根据当前选择的就诊类型判断确认条码是否适用
const canConfirmBarcode = computed(() => {
  const permission = businessPermission.value.qcl_001;
  return permission.paramValue != "0" && String(permission.visitTypeScope).split(",").includes(String(query.visitType));
});

// 就诊类型加载完成后优先选择接口标记的默认项，没有默认项时选择第一项
watch(visitTypes, (newVisitTypes) => {
  if (newVisitTypes.length > 0 && !query.visitType) {
    query.visitType = getCurrentUserVisitTypeDefault(newVisitTypes);
  }
}, { flush: "sync" });

const colorTag = ref([
  { color: "#E37318", text: "打印失败" },
  { color: "#2BA471", text: "条码已确认" },
  { color: "#8B8B8B", text: "已取消" },
  { color: "#D54941", text: "条码作废" }
]);

const columns = [
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "patientSexName", label: "性别", minWidth: 100 },
  { prop: "age", label: "年龄", minWidth: 60 },
  { prop: "sampleTubeName", label: "分管类型", minWidth: 100, showOverflowTooltip: true },
  { prop: "sampeVolume", label: "采样量提示", minWidth: 120 },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "appliedItems", label: "检测项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 150, showOverflowTooltip: false }
];
const tagCount = ref([]);

// 使用通用的 PDF 打印 Hook
const { pdfViewerRef: printViewerRef, pdfPrintConfig, printBarcodeByVisitType, handlePdfReady, handlePdfError } = usePdfPrint();

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: handlePdfReady,
  onError: handlePdfError
};

// 获取列表数据
const getListApi = async () => {
  // 后端需求先请求该接口
  await ybcj_getSampleCollectionInfo({
    startTime: dayjs(query.date).startOf("day").format("YYYY-MM-DD HH:mm:ss"), // 转化为日期00:00:00
    endTime: dayjs(query.date).endOf("day").format("YYYY-MM-DD HH:mm:ss"), // 转化为日期23:59:59
    visitType: query.visitType
  }).catch(() => { });

  const res = await ybcj_getTableListByBarcode({
    visitNo: query.keyword,
    date: query.date ? query.date + " 00:00:00" : "",
    visitType: query.visitType
  });

  // 查询数据后调用 handle_zdzb 方法，传入返回的数据
  if (res && res.data) {
    await handle_zdzb(res.data);
  }

  return res;
};

// 获取样本类型统计数据
const getTagCountData = async () => {
  try {
    const res = await ybcj_statisticsCount({
      startTime: query.date ? query.date + " 00:00:00" : "",
      endTime: query.date ? query.date + " 23:59:59" : "",
      status: 0, // 0-未采样
      visitType: query.visitType
    });
    if (res && res.data) {
      tagCount.value = res.data;
    }
  } catch (error) {
    console.error("获取统计数据失败:", error);
  }
};
// 查询
const handleSearch = async () => {
  //清空勾选数据
  selectedRows.value = [];
  await tableRef.value?.getList({}, true);
  // 等待 DOM 更新完成后再执行全选
  await nextTick();
  //勾选表格中所有数据
  tableRef.value?.elTableRef?.toggleAllSelection();
  //获取表格勾选数据
  selectedRows.value = tableRef.value?.elTableRef?.getSelectionRows();
  getTagCountData();
  query.keyword = "";
};

// 选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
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

  // const styles = {
  //   2: { backgroundColor: "#D1FAE5" } // 浅绿色 - 条码已确认
  // };
  // return styles[row.status] || {};
};
// 通用操作处理（抽取公共逻辑）
const handleOperation = async (operationName, apiFunction, options = {}) => {
  const { requireSingle = true, successMessage = "操作成功", buildPayload = (ids) => ids } = options;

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
    // 不同接口入参结构不同，这里按调用方传入的构造函数组装参数
    await apiFunction(buildPayload(ids));
    ElMessage.success(successMessage);
    handleSearch();
  } catch (error) {
    console.error(`${operationName}失败:`, error);
  }
};

// 确认条码
const handle_qrtm = () => handleOperation("确认条码", ybcj_confirmBarcode_qrtm, { successMessage: "确认条码成功" });

// 重打条码
const handle_zdzb = async (data) => {
  if (data && data.length) {
    // 过滤出未打印的数据（printFlag 为 0）
    const unprintedRows = data.filter(row => row.printFlag === 0)

    if (unprintedRows.length === 0) {
      console.log('条码数据都是已打印的');
      return
    }
  } else {
    if (!selectedRows.value || !selectedRows.value.length) {
      ElMessage.warning("请选择要操作的数据");
      return;
    }
  }

  try {
    // 获取打印配置（不包含 templateId）
    const res = await getPrintConfigApi();

    const baseConfig = {
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode
    };

    // 使用 Hook 提供的按 visitType 分类打印方法
    await printBarcodeByVisitType(data || selectedRows.value, baseConfig);
  } catch (error) {
    console.error("打印条码失败:", error);
  }
};

// 确认采样
const handle_qrcc = () => handleOperation("确认采样", ybcj_confirmSample_qrcy, {
  successMessage: "确认采样成功",
  buildPayload: (ids) => ({ ids })
});

// 组件挂载时加载数据
onMounted(() => {
  // handleSearch();
});
</script>

<style scoped lang="scss">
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
  color: #333;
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

/* 日期选择器样式 */
:deep(.el-date-editor) {
  background-color: #fff;
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.08);
  border-radius: 10px;
  border: none;
}

:deep(.el-date-editor .el-input__wrapper) {
  box-shadow: none;
  border-radius: 10px;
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
:deep(.el-input--large) {
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.08);
  border-radius: 10px;
}

/* 分页样式 */
:deep(.el-pagination) {
  margin-top: 16px;
  justify-content: center;
}

:deep(.el-select__wrapper) {
  height: 50px !important;
  min-height: 50px;
  border-radius: 10px;
}
</style>
