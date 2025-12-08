<!--
 * @Description: 未签收页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden relative" :style="{ backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }">
    <!-- 顶部搜索区域 -->
    <div class="flex items-center justify-center gap-3 p-[30px] pb-[20px]">
      <el-input v-model="searchKeyword" placeholder="请输入关键字号/扫码查询" clearable class="w-[450px] h-[50px]" @change="handleSearch" size="large">
        <template #prefix>
          <el-icon>
            <Search />
          </el-icon>
        </template>
        <template #append>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </template>
      </el-input>
      <el-button type="primary" @click="handleConfirmReceive" class="h-[50px]">确认签收</el-button>
    </div>
    <div class="h-[540px] overflow-hidden w-[1272px] ml-auto mr-auto p-[16px] bg-white/80 flex flex-col">
      <!-- 统计信息 -->
      <div class="flex items-center justify-between mb-[14px]">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2">
            <div class="w-[14px] h-[14px] bg-[#FCD34D]"></div>
            <span class="text-sm">黄管 {{ statistics.yellow }}</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-[14px] h-[14px] bg-[#9CA3AF]"></div>
            <span class="text-sm">灰管 {{ statistics.gray }}</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-[14px] h-[14px] bg-[#FCA5A5]"></div>
            <span class="text-sm">粉红色管 {{ statistics.pink }}</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-[14px] h-[14px] bg-[#EF4444]"></div>
            <span class="text-sm">急 {{ statistics.urgent }}</span>
          </div>
        </div>
        <div>
            <el-tag type="danger" size="small">签收失败({{ statistics.fail }})</el-tag>
        </div>
      </div>

      <!-- 表格区域 -->
      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :get-list-api="getListApi" :is-show-selection="true" :row-style="getRowStyle" @selection-change="handleSelectionChange" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { ybqs_wqs_getTableList, ybqs_wqs_confirmReceive } from "@/api/server/ybcj/ybcj.js";
import bgImage from "@/assets/image/ybcj_view/ybcj_bg.png";
const tableRef = ref();
const selectedRows = ref([]);
const searchKeyword = ref("");

const statistics = reactive({
  yellow: 210,
  gray: 100,
  pink: 420,
  urgent: 10,
  fail: 5
});

const columns = [
  { prop: "deliveryTime", label: "送检时间", width: 160 },
  { prop: "arrivalTime", label: "送到时间", width: 160 },
  { prop: "barcode", label: "条码", width: 140 },
  { prop: "patientName", label: "姓名", width: 100 },
  { prop: "address", label: "住址", minWidth: 140, showOverflowTooltip: true },
  { prop: "age", label: "年龄", width: 80 },
  { prop: "expressSource", label: "快递来源", width: 120 },
  { prop: "testItem", label: "检验项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleCode", label: "样本编码", width: 120 },
  { prop: "sampleNo", label: "样本编号", width: 120 },
  { prop: "transitTime", label: "中转时间", width: 160 }
];

// 行样式函数
const getRowStyle = ({ row }) => {
  const styles = {
    1: { backgroundColor: "#FEF3C7" }, // 黄色
    2: { backgroundColor: "#E5E7EB" }, // 灰色
    3: { backgroundColor: "#FECACA" }, // 粉红色
    4: { backgroundColor: "#FCA5A5" } // 红色
  };
  return styles[row.status] || {};
};

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;

  const res = await ybqs_wqs_getTableList({
    pageNum,
    pageSize,
    keyword: searchKeyword.value
  });
  return res;
};

const handleSearch = () => {
  tableRef.value?.getList({}, true);
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 确认签收
const handleConfirmReceive = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择记录");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.id);
    await ybqs_wqs_confirmReceive({ ids });
    ElMessage.success("确认签收成功");
    handleSearch();
  } catch (error) {
    console.error("操作失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};
</script>

<style scoped></style>
