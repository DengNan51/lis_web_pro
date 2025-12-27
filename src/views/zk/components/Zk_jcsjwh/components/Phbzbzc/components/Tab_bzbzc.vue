<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 靶值标准差Tab
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- 上部：项目列表 -->
    <div class="flex-1 border-b border-[#e5e6eb] flex flex-col min-h-0">
      <div class="flex items-center gap-2 mb-[12px]">
        <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable 
          ref="topTableRef" 
          class="flex-1" 
          :columns="topColumns" 
          :highlight-current-row="true"
          :pagination-is-show="true" 
          :get-list-api="getTopListApi"
          @handleCurrentChange="onRowClick"
        >
          <template #operate="{ row }">
            <el-button link size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </ShowTable>
      </div>
    </div>

    <!-- 下部：靶值标准差详情 -->
    <div class="flex-1 flex flex-col min-h-0 pt-3">
      <div class="flex items-center px-1 pb-3">
        <div class="flex-1 text-[#333] text-[14px] font-semibold">靶值标准差详情</div>
      </div>
      <div class="flex-1 min-h-0">
        <template v-if="selectedItem && selectedItem.id">
          <ShowTable 
            ref="bottomTableRef" 
            class="flex-1" 
            :columns="bottomColumns" 
            :pagination-is-show="true" 
            :data="bottomData"
          />
        </template>
        <el-empty v-else description="请先选择上方项目" :image-size="80" />
      </div>
    </div>

    <!-- 新增/编辑弹框 -->
    <Dialog_add_bzAnddx ref="dialogRef" @success="onSaveSuccess" />
  </div>
</template>

<script setup>
import { ref, watch,onMounted } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_add_bzAnddx from "./Dialog_add_bzAnddx.vue";

const props = defineProps({
  selectedPh: { type: Object, default: () => ({}) }
});

const topTableRef = ref();
const bottomTableRef = ref();
const selectedItem = ref(null);
const dialogRef = ref();

// 上表格列配置
const topColumns = [
  { prop: "itemName", label: "项目名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "itemShortName", label: "项目简称", width: 120 },
  { prop: "operate", label: "操作", width: 140, fixed: "right", align: "center" }
];

// 下表格列配置
const bottomColumns = [
  { prop: "phName", label: "批号", width: 140 },
  { prop: "targetValue", label: "靶值", width: 120 },
  { prop: "standardDeviation", label: "标准差", width: 120 },
  { prop: "startDate", label: "开始日期", minWidth: 160 },
  { prop: "endDate", label: "截至时间", minWidth: 160 },
  { prop: "remark", label: "备注", minWidth: 200, showOverflowTooltip: true }
];

// 下表格数据
const bottomData = ref([]);

/**
 * 获取上表格列表（Mock）
 */
const getTopListApi = async (params) => {
  if (!props.selectedPh || !props.selectedPh.id) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          itemName: "白细胞",
          itemShortName: "WBC",
          inforData: [
            { id: 101, phName: "20250811", targetValue: "10.5", standardDeviation: "0.5", startDate: "2025-01-02", endDate: "2025-01-02", remark: "" },
            { id: 102, phName: "20250615", targetValue: "10.8", standardDeviation: "0.6", startDate: "2025-02-01", endDate: "2025-02-28", remark: "测试备注" }
          ]
        },
        {
          id: 2,
          itemName: "红细胞",
          itemShortName: "RBC",
          inforData: [
            { id: 201, phName: "20250811", targetValue: "4.2", standardDeviation: "0.3", startDate: "2025-01-02", endDate: "2025-01-02", remark: "" },
            { id: 202, phName: "20250615", targetValue: "4.5", standardDeviation: "0.4", startDate: "2025-03-01", endDate: "2025-03-31", remark: "" }
          ]
        },
        {
          id: 3,
          itemName: "血红蛋白",
          itemShortName: "HGB",
          inforData: [
            { id: 301, phName: "20250811", targetValue: "150", standardDeviation: "8", startDate: "2025-01-02", endDate: "2025-01-02", remark: "" }
          ]
        },
        {
          id: 4,
          itemName: "血小板",
          itemShortName: "PLT",
          inforData: [
            { id: 401, phName: "20250811", targetValue: "250", standardDeviation: "15", startDate: "2025-01-02", endDate: "2025-01-02", remark: "" }
          ]
        }
      ];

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

/**
 * 刷新上表格
 */
const refreshTopTable = async() => {
  await topTableRef.value?.getList({id: props.selectedPh.id}, true);
  //默认选中第一行
  if (topTableRef.value?.tableData?.length > 0) {
    topTableRef.value?.elTableRef?.setCurrentRow(topTableRef.value?.tableData?.[0]);
    selectedItem.value = topTableRef.value?.tableData?.[0];
  }
};

/**
 * 行点击事件
 */
const onRowClick = (row) => {
  selectedItem.value = row;
  // 从选中行的 inforData 中获取详情数据
  bottomData.value = row.inforData || [];
};

/**
 * 新增
 */
const handleAdd = () => {
  if (!props.selectedPh || !props.selectedPh.id) {
    ElMessage.warning("请先选择批号");
    return;
  }
  // 传递批号信息给弹框
  dialogRef.value?.open(null, "bzbzc", props.selectedPh);
};

/**
 * 编辑
 */
const handleEdit = (row) => {
  // 传递项目信息和批号信息给弹框
  dialogRef.value?.open(row, "bzbzc", props.selectedPh);
};

/**
 * 删除
 */
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除项目"${row.itemName}"吗？`, "提示", {
      type: "warning"
    });

    // TODO: 调用删除接口
    ElMessage.success("删除成功");
    refreshTopTable();
  } catch (e) {
    // 用户取消
  }
};

/**
 * 保存成功回调
 */
const onSaveSuccess = () => {
  refreshTopTable();
};

// 监听 selectedPh 变化
watch(
  () => props.selectedPh,
  (newVal) => {
    if (newVal && newVal.id) {
      refreshTopTable();
      selectedItem.value = null;
      bottomData.value = [];
    }
  },
  { immediate: false }
);
onMounted(() => {
  refreshTopTable();
});
</script>

<style scoped></style>

