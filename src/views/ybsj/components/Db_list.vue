<!--
 * @Description: 包裹列表组件
-->
<template>
  <div>
    <!-- 顶部查询区域 -->
    <div class="flex items-center gap-3 mb-4 pt-[12px]">
      <el-date-picker v-model="query.date" type="date" placeholder="请选择日期" value-format="YYYY-MM-DD" class="w-[140px]"
        :clearable="false" />
      <el-input v-model="query.barcode" placeholder="请输入条码/包裹号" clearable class="w-[240px]"
        @keyup.enter="handleSearch" />
      <el-button type="primary" @click="handleSearch">查询</el-button>
    </div>

    <!-- 左右表格区域 -->
    <div class="flex gap-4 h-[560px]">
      <!-- 左侧表格 - 包裹列表 -->
      <div class="flex-[4] overflow-hidden">
        <ShowTable ref="leftTableRef" :columns="leftColumns" :highlight-current-row="true" :pagination-is-show="false"
          :get-list-api="getPackageListApi" :index-type="true" @handleCurrentChange="handlePackageSelect">
          <template #operate="{ row }">
            <el-button link type="primary" size="small" @click="handleCancelPackage(row)">取消打包</el-button>
            <el-button link type="primary" size="small" @click="handleReprintBarcode(row)">重打包裹码</el-button>
          </template>
        </ShowTable>
      </div>

      <!-- 右侧表格 - 包裹详情 -->
      <div class="flex-[6] overflow-hidden">
        <ShowTable ref="rightTableRef" :columns="rightColumns" :highlight-current-row="false"
          :pagination-is-show="false" :data="rightListData" :index-type="true"
          :empty-description="!currentPackage ? '请选择包裹' : '暂无数据'" />
      </div>
    </div>

    <!-- 底部操作区域 -->
    <div class="flex items-center justify-end mt-4">
      <el-button @click="handleClose">关闭</el-button>
    </div>

    <!-- 条码打印 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ybsj_getPackageList, ybsj_batchCancelPackage } from "@/api/server/ybsj/ybsj.js";
import dayjs from "dayjs";
import { getPrintConfigApi } from "@/api/server/print"
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";

const emits = defineEmits(["close"]);
const props = defineProps({
  type: {
    type: [String, Number],
    default: 3 //SAMPLED("3", "已采样"),RETURNED("8", "已退回")
  }
});
const leftTableRef = ref();
const rightTableRef = ref();
const currentPackage = ref(null);
const rightListData = ref([]);

// 查询条件
const query = reactive({
  date: dayjs().format("YYYY-MM-DD"),
  barcode: ""
});

// 左侧包裹列表表格列定义
const leftColumns = [
  { prop: "packageCode", label: "包裹号", minWidth: 120 },
  { prop: "count", label: "样本数量", minWidth: 100 },
  { prop: "operate", label: "操作", minWidth: 80, fixed: "right" }
];

// 右侧包裹详情表格列定义（根据接口文档 PackedListDetailVO）
const rightColumns = [
  { prop: "sampleGroupName", label: "分管类型", minWidth: 100, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "barCode", label: "条码号", minWidth: 100 },
  { prop: "patientName", label: "患者姓名", minWidth: 100 },
  { prop: "visitNo", label: "登记号", minWidth: 120 }
];

// 使用通用的 PDF 打印 Hook
const {
  pdfViewerRef: printViewerRef,
  pdfPrintConfig,
  printPdf,
  handlePdfReady,
  handlePdfError
} = usePdfPrint();

// 保存当前打印的条码
const currentBarcodes = ref('');

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: () => handlePdfReady(currentBarcodes.value),
  onError: handlePdfError
};

// 获取包裹列表数据
const getPackageListApi = async () => {
  try {
    const res = await ybsj_getPackageList({
      queryTime: query.date ? query.date + " 00:00:00" : "", // 查询日期
      keyword: query.barcode, // 条码号/包裹号
      status: props.type
    });
    return res;
  } catch (error) {
    console.error("获取包裹列表失败:", error);
    return {
      code: 200,
      data: {
        list: [],
        total: 0
      }
    };
  }
};

// 查询
const handleSearch = () => {
  leftTableRef.value?.getList?.({}, true);
  currentPackage.value = null;
  // 清空右侧详情
  rightListData.value = [];
};

// 选择包裹 - 显示右侧详情（根据接口文档 PackedListVO 结构）
const handlePackageSelect = (row) => {
  if (!row) return;

  currentPackage.value = row;
  // 右侧数据从选中行的 detailVOList 字段获取
  rightListData.value = row.detailVOList || [];
};

// 取消打包
const handleCancelPackage = async (row) => {
  try {
    await ElMessageBox.confirm("确定取消打包吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    // 批量取消打包接口需要传入 id 数组（从 detailVOList 中提取）
    const ids = (row.detailVOList || []).map((item) => item.id).filter(Boolean);
    if (ids.length === 0) {
      ElMessage.warning("该包裹没有有效数据");
      return;
    }

    await ybsj_batchCancelPackage(ids);

    ElMessage.success("取消打包成功");
    // 清空右侧详情
    rightListData.value = [];
    currentPackage.value = null;
    // 重新查询左侧列表
    handleSearch();
  } catch (error) {
    if (error !== "cancel") {
      console.error("取消打包失败:", error);
      // ElMessage.error(error?.message || "取消打包失败");
    }
  }
};

// 重打包裹码
const handleReprintBarcode = async (row) => {
  try {
    // 保存条码供 handlePdfReady 使用
    currentBarcodes.value = row.barCode;

    // 模拟从接口获取配置参数
    const res = await getPrintConfigApi();

    const dynamicConfig = {
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode,
      templateId: res.templateId
    };

    // 使用 Hook 提供的打印方法，传入动态获取的配置
    printPdf({
      ...dynamicConfig,
      queryParams: {
        barcode: row.barCode
      }
    });
  } catch (error) {
    console.error("重打包裹码失败:", error);
    // ElMessage.error(error?.message || "重打包裹码失败");
  }
};

// 关闭
const handleClose = () => {
  emits("close");
};

// 初始化
const init = () => {
  handleSearch();
};

// 重置
const reset = () => {
  query.barcode = "";
  query.date = dayjs().format("YYYY-MM-DD");
  rightListData.value = [];
  currentPackage.value = null;
};

defineExpose({ init, reset });
</script>

<style scoped></style>
