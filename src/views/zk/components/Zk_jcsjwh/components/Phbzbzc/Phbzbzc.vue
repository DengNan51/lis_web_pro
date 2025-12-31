<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 批号靶值标准差
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden gap-3">
      <!-- 左侧：仪器质控物批号 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <!-- 上部：批号列表 -->
        <div class="flex-[2] border-b border-[#e5e6eb] flex flex-col min-h-0 p-[12px]">
          <div class="flex items-center justify-between gap-2 mb-[12px]">
            <div class="flex items-center gap-2">
              <!-- 仪器选择 -->
              <searchSelectVal
                v-model="query.instrumentId"
                placeholder="全部仪器"
                clearable
                class="!w-[180px]"
                :httpFn="yqsz_getTableList"
                :sendData="{ status: 1 }"
                label="tname"
                value="id"
                listName="records"
                pageSizeKey="pageSize"
                pageKey="pageNum"
                :includeKeyword="true"
                :defaults="[]"
                @change="refreshPhTable(true)"
              />
              <!-- 关键字搜索 -->
              <el-input class="w-[200px]" v-model="phQuery.keyword" placeholder="批号名称" clearable @change="refreshPhTable(true)" />
            </div>
            <div class="flex gap-2">
              <el-button type="primary" @click="handleAddPh" :icon="Plus">新增</el-button>
            </div>
          </div>
          <div class="flex-1 min-h-0">
            <ShowTable ref="phTableRef" class="flex-1" :columns="phColumns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getZkwListApi" @handleCurrentChange="onZkwRowClick">
              <template #operate="{ row }">
                <el-button link size="small" type="primary" @click="handleEditPh(row)">编辑</el-button>
                <el-button link size="small" type="danger" @click="handleDeletePh(row)">删除</el-button>
              </template>
            </ShowTable>
          </div>
        </div>

        <!-- 下部：批号靶值标准差详情 -->
        <div class="flex-1 flex flex-col min-h-0 p-[12px] overflow-hidden">
          <div class="flex items-center justify-between px-1 pb-3">
            <div class="flex-1 text-[#333] text-[14px] font-semibold">
              <span>仪器质控物批号</span>
              <el-button type="primary" @click="handleAddPh" :icon="Plus" class="ml-[12px]" :disabled="!selectedZkw || !selectedZkw.id">新增</el-button>
            </div>
            <div class="w-[200px]">
              <el-input v-model="phQuery.keyword" placeholder="批号名称" clearable @change="refreshPhTable(true)" />
            </div>
          </div>
          <div class="flex-1 min-h-0">
            <ShowTable ref="phDetailTableRef" class="flex-1" :columns="phDetailColumns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getPhListApi" @handleCurrentChange="onPhRowClick">
              <template #operate="{ row }">
                <el-button link size="small" type="primary" @click.stop="handelClickRow('edit', row)">编辑</el-button>
                <el-button link size="small" type="danger" @click.stop="handelClickRow('delete', row)">删除</el-button>
              </template>
            </ShowTable>
            <!-- <el-empty v-else description="请先选择上方批号" :image-size="80" /> -->
          </div>
        </div>
      </div>

      <!-- 右侧：靶值标准差配置 -->
      <div class="h-full w-[50vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col min-h-0 overflow-hidden" style="box-sizing: border-box">
        <div class="flex items-center">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">靶值标准差详情</div>
        </div>
        <div class="flex items-center mb-2">
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane v-for="(item, index) in tabs" :key="index" :label="item.label" :name="item.name" />
          </el-tabs>
        </div>
        <div class="flex-1 min-h-0 overflow-hidden">
          <template v-if="selectedPh && selectedPh.id">
            <component ref="rightComp" :is="compMap[activeTab]" :selected-ph="selectedPh" :key="selectedPh.id" />
          </template>
          <el-empty v-else description="请先选择左侧批号详情" :image-size="80" />
        </div>
      </div>
    </div>

    <!-- 批号新增/编辑弹框 -->
    <Dialog_add_ph ref="dialogPhRef" @success="onPhSaveSuccess" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_add_ph from "./components/Dialog_add_ph.vue";
import Tab_bzbzc from "./components/Tab_bzbzc.vue";
import Tab_dx from "./components/Tab_dx.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { yqsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";

const query = reactive({ instrumentId: null });
const phQuery = reactive({ keyword: "" });
const phTableRef = ref();
const phDetailTableRef = ref();
const selectedZkw = ref(null);
const selectedPh = ref(null);
const dialogPhRef = ref();
const rightComp = ref();

// Tab 配置
const tabs = ref([
  { label: "靶值标准差", name: "bzbzc" },
  { label: "定性", name: "dx" }
]);

const activeTab = ref("bzbzc");

// 组件映射
const compMap = {
  bzbzc: Tab_bzbzc,
  dx: Tab_dx
};

// 批号列表列配置
const phColumns = [
  { prop: "zkwName", label: "仪器质控物名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "concentration", label: "浓度", minWidth: 120 },
  { prop: "group", label: "分组", minWidth: 130 },
  { prop: "startDate", label: "开始时间", minWidth: 120 },
  { prop: "endDate", label: "截至时间", width: 140 },
  { prop: "isUsed", label: "是否使用", width: 140, format: (row) => (row.isUsed === 1 ? "是" : "否") }
];

// 批号详情列配置
const phDetailColumns = [
  { prop: "zkwName", label: "仪器质控物名称", minWidth: 140 },
  { prop: "concentration", label: "浓度水平", width: 120 },
  { prop: "manufacturer", label: "厂家", width: 100 },
  { prop: "validDate", label: "有效日期", width: 100 },
  { prop: "startDate", label: "开始使用日期", width: 100 },
  { prop: "endDate", label: "截至日期", width: 100 },
  { prop: "operate", label: "操作", width: 140, fixed: "right", align: "center" }
];

/**
 * 获取质控物列表（Mock）
 */
const getZkwListApi = async (params) => {
  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          phName: "20250811",
          validDate: "2025/12/31",
          startUseDate: "2025/08/11",
          endDate: "2025/12/31"
        },
        {
          id: 2,
          phName: "20250615",
          validDate: "2025/10/15",
          startUseDate: "2025/06/15",
          endDate: "2025/10/15"
        },
        {
          id: 3,
          phName: "20250320",
          validDate: "2025/08/20",
          startUseDate: "2025/03/20",
          endDate: "2025/08/20"
        },
        {
          id: 4,
          phName: "20250115",
          validDate: "2025/06/15",
          startUseDate: "2025/01/15",
          endDate: "2025/06/15"
        }
      ];

      const keyword = phQuery.keyword?.toLowerCase() || "";
      const filteredData = keyword ? mockData.filter((item) => item.phName.toLowerCase().includes(keyword)) : mockData;

      const page = params?.pageNum || params?.currentPage || 1;
      const pageSize = params?.pageSize || 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: filteredData.slice(start, end),
          total: filteredData.length,
          size: pageSize,
          current: page
        }
      });
    }, 200);
  });
  // ========== 📌 MOCK 数据结束 ==========
};

/**
 * 刷新批号列表
 */
const refreshPhTable = async (reset = false) => {
  await phTableRef.value?.getList(
    {
      keyword: phQuery.keyword,
      instrumentId: query.instrumentId
    },
    reset
  );
  //默认选中第一行
  if (phTableRef.value?.tableData?.length > 0) {
    phTableRef.value?.elTableRef?.setCurrentRow(phTableRef.value?.tableData?.[0]);
    selectedZkw.value = phTableRef.value?.tableData?.[0];
  }
};

/**
 * 批号行点击事件
 */
const onZkwRowClick = async (row) => {
  selectedZkw.value = row;
  selectedPh.value = null; // 重置批号详情选中项
  // 刷新批号详情表格
  await refreshPhDetailTable(true);
};
/**
 * 获取批号详情列表数据（根据选中的批号返回对应数据）
 */
const getPhListApi = async (params) => {
  if (!selectedZkw.value || !selectedZkw.value.id) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      // 根据不同批号返回不同的详情数据
      const mockDataMap = {
        1: [
          // 批号 20250811
          { id: 101, itemName: "白细胞", itemShortName: "WBC", targetValue: "10.5", standardDeviation: "0.5", cv: "4.8%", ccv: "5.2%" },
          { id: 102, itemName: "红细胞", itemShortName: "RBC", targetValue: "4.2", standardDeviation: "0.3", cv: "7.1%", ccv: "7.5%" },
          { id: 103, itemName: "血红蛋白", itemShortName: "HGB", targetValue: "150", standardDeviation: "8", cv: "5.3%", ccv: "5.7%" },
          { id: 104, itemName: "血小板", itemShortName: "PLT", targetValue: "250", standardDeviation: "15", cv: "6.0%", ccv: "6.5%" }
        ],
        2: [
          // 批号 20250615
          { id: 201, itemName: "白细胞", itemShortName: "WBC", targetValue: "11.2", standardDeviation: "0.6", cv: "5.4%", ccv: "5.8%" },
          { id: 202, itemName: "红细胞", itemShortName: "RBC", targetValue: "4.5", standardDeviation: "0.4", cv: "8.9%", ccv: "9.2%" },
          { id: 203, itemName: "血小板", itemShortName: "PLT", targetValue: "260", standardDeviation: "18", cv: "6.9%", ccv: "7.3%" }
        ],
        3: [
          // 批号 20250320
          { id: 301, itemName: "血红蛋白", itemShortName: "HGB", targetValue: "145", standardDeviation: "7", cv: "4.8%", ccv: "5.2%" },
          { id: 302, itemName: "中性粒细胞", itemShortName: "NEU", targetValue: "65", standardDeviation: "5", cv: "7.7%", ccv: "8.2%" },
          { id: 303, itemName: "淋巴细胞", itemShortName: "LYM", targetValue: "28", standardDeviation: "3.5", cv: "12.5%", ccv: "13.0%" }
        ],
        4: [
          // 批号 20250115
          { id: 401, itemName: "淋巴细胞", itemShortName: "LYM", targetValue: "25", standardDeviation: "3", cv: "12.0%", ccv: "12.5%" },
          { id: 402, itemName: "单核细胞", itemShortName: "MONO", targetValue: "8", standardDeviation: "1.2", cv: "15.0%", ccv: "15.5%" }
        ]
      };

      const mockData = mockDataMap[selectedZkw.value.id] || [];

      const page = params?.pageNum || params?.currentPage || 1;
      const pageSize = params?.pageSize || 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: mockData.slice(start, end),
          total: mockData.length,
          size: pageSize,
          current: page
        }
      });
    }, 200);
  });
  // ========== 📌 MOCK 数据结束 ==========
};
const refreshPhDetailTable = async (reset = false) => {
  await phDetailTableRef.value?.getList({ id: selectedZkw.value?.id }, reset);
  //默认选中第一行
  if (phDetailTableRef.value?.tableData?.length > 0) {
    phDetailTableRef.value?.elTableRef?.setCurrentRow(phDetailTableRef.value?.tableData?.[0]);
    selectedPh.value = phDetailTableRef.value?.tableData?.[0];
  }
};
/**
 * 批号详情行点击事件
 */
const onPhRowClick = (row) => {
  selectedPh.value = row;
  // 重置右侧选中项
  if (rightComp.value) {
    rightComp.value.selectedItem = null;
  }
};
const handelClickRow = (type, row) => {
  switch (type) {
    case "edit":
      dialogPhRef.value?.open(row);

      break;
    case "delete":
      handleDeletePh(row);
      break;
  }
};
/**
 * 新增批号
 */
const handleAddPh = () => {
  dialogPhRef.value?.open();
};

/**
 * 删除批号
 */
const handleDeletePh = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除当前批号？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    // TODO: 调用删除接口
    // await api.deletePh({ id: row.id });

    ElMessage.success("删除成功");
    refreshPhTable();
    if (selectedZkw.value?.id === row.id) {
      selectedZkw.value = null;
      selectedPh.value = null;
    }
  } catch (e) {
    // 用户取消
  }
};

/**
 * 批号保存成功回调
 */
const onPhSaveSuccess = () => {
  refreshPhTable();
};

// 监听批号选择变化，重置批号详情选择
watch(
  () => selectedZkw.value,
  (newVal) => {
    selectedPh.value = null;
  }
);

onMounted(() => {
  refreshPhTable(true);
});
</script>

<style scoped lang="scss"></style>
