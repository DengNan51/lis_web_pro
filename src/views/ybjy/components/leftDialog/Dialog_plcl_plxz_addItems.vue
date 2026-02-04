<!--
 * @Description: 新增项目弹框
-->
<template>
  <el-dialog v-model="visible" title="新增项目" width="900px" :close-on-click-modal="false" @close="handleClose">
    <!-- 搜索框 -->
    <div class="mb-4">
      <el-input
        v-model="searchKeyword"
        placeholder="项目名称/编码/简码/英文名称"
        clearable
        class="w-full"
        @input="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <!-- 项目表格 -->
    <div class="h-[500px]">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :data="filteredTableData"
        :pagination-is-show="false"
        :index-type="true"
        :is-show-selection="true"
        :highlight-current-row="false"
        @handleSelectionChange="handleSelectionChange"
      />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";

const emits = defineEmits(["confirm"]);

const visible = ref(false);
const loading = ref(false);
const tableRef = ref();
const searchKeyword = ref("");
const selectedRows = ref([]);

// 表格列配置
const columns = computed(() => [
  { prop: "itemCode", label: "项目编码", minWidth: 100, showOverflowTooltip: true },
  { prop: "testItem", label: "项目名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "enName", label: "英文名称", minWidth: 120, showOverflowTooltip: true }
]);

// 模拟项目数据
const tableData = ref([
  { itemCode: "BH0022", testItem: "白细胞", shortName: "LEU", enName: "LEU", combinationItem: "血常规" },
  { itemCode: "BH0022", testItem: "隐血", shortName: "BLD", enName: "BLD", combinationItem: "尿常规" },
  { itemCode: "BH0022", testItem: "尿蛋白", shortName: "PRO", enName: "PRO", combinationItem: "尿常规" },
  { itemCode: "BH0022", testItem: "胆红素", shortName: "BIL", enName: "BIL", combinationItem: "肝功能" },
  { itemCode: "BH0022", testItem: "血小板第三次聚集率", shortName: "XXBDECJJ", enName: "XXBDECJJ", combinationItem: "血小板" },
  { itemCode: "BH0023", testItem: "钙", shortName: "Ca", enName: "Calcium", combinationItem: "电解质" },
  { itemCode: "BH0024", testItem: "钠", shortName: "Na", enName: "Sodium", combinationItem: "电解质" },
  { itemCode: "BH0025", testItem: "钾", shortName: "K", enName: "Potassium", combinationItem: "电解质" }
]);

// 过滤后的表格数据
const filteredTableData = computed(() => {
  if (!searchKeyword.value) {
    return tableData.value;
  }
  
  const keyword = searchKeyword.value.toLowerCase();
  return tableData.value.filter(item => {
    return (
      item.itemCode?.toLowerCase().includes(keyword) ||
      item.testItem?.toLowerCase().includes(keyword) ||
      item.shortName?.toLowerCase().includes(keyword) ||
      item.enName?.toLowerCase().includes(keyword)
    );
  });
});

/**
 * 打开弹窗
 */
const open = () => {
  visible.value = true;
  searchKeyword.value = "";
  selectedRows.value = [];
  
  // TODO: 调用接口获取项目列表
  // loadItemList();
};

/**
 * 搜索
 */
const handleSearch = () => {
  // 搜索逻辑已在 computed 中处理
};

/**
 * 表格多选回调
 */
const handleSelectionChange = (rows) => {
  selectedRows.value = rows;
};

/**
 * 确认选择
 */
const handleConfirm = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请至少选择一个项目");
    return;
  }

  emits("confirm", selectedRows.value);
  visible.value = false;
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  searchKeyword.value = "";
  selectedRows.value = [];
};

defineExpose({
  open
});
</script>

<style scoped lang="scss">
</style>
