<!--
 * @Description: 新增项目弹框
-->
<template>
  <el-dialog v-model="visible" title="新增项目" width="900px" :close-on-click-modal="false" @close="handleClose">
    <!-- 搜索框 -->
    <div class="mb-4">
      <el-input v-model="searchKeyword" placeholder="项目名称/编码/简码/英文名称" clearable class="w-full" @input="handleSearch">
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <!-- 项目表格 -->
    <div class="h-[500px]">
      <ShowTable :columns="columns" :data="filteredTableData" :pagination-is-show="false" :index-type="true" :is-show-selection="true" :highlight-current-row="false" @handleSelectionChange="handleSelectionChange" />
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
import { ref, computed } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { ybjy_query_wsw_unsetList } from "@/api/server/ybjy/ybjy_right_ljz";

const emits = defineEmits(["confirm"]);

const visible = ref(false);
const loading = ref(false);
const searchKeyword = ref("");
const selectedRows = ref([]);
const groupId = ref("");

// 表格列配置
const columns = computed(() => [
  { prop: "code", label: "项目编码", minWidth: 100, showOverflowTooltip: true },
  { prop: "tname", label: "项目名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "enName", label: "英文名称", minWidth: 120, showOverflowTooltip: true }
]);

// 项目数据
const tableData = ref([]);

// 过滤后的表格数据
const filteredTableData = computed(() => {
  if (!searchKeyword.value) {
    return tableData.value;
  }

  const keyword = searchKeyword.value.toLowerCase();
  return tableData.value.filter((item) => {
    return item.code?.toLowerCase().includes(keyword) || item.tname?.toLowerCase().includes(keyword) || item.nameShort?.toLowerCase().includes(keyword) || item.enName?.toLowerCase().includes(keyword);
  });
});

/**
 * 打开弹窗
 */
const open = (testGroupId) => {
  groupId.value = testGroupId;
  visible.value = true;
  searchKeyword.value = "";
  selectedRows.value = [];
  tableData.value = [];

  // 调用接口获取项目列表
  loadItemList();
};

/**
 * 加载未添加项目列表
 */
const loadItemList = async () => {
  if (!groupId.value) {
    ElMessage.warning("检验组信息不完整");
    return;
  }

  try {
    loading.value = true;
    const res = await ybjy_query_wsw_unsetList({
      testGroupId: groupId.value,
    });

    if (res.code === 200 && res.data) {
      tableData.value = res.data;
    } else {
      tableData.value = [];
    }
  } catch (error) {
    console.error("查询项目列表失败:", error);
    tableData.value = [];
  } finally {
    loading.value = false;
  }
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
 * 处理已勾选的数据，行数据中没有itemList直接选择当前对象，有itemList的填充itemList里的对象
 */
const flattenArray = (arr) => {
  const result = []
  
  for (const item of arr) {
    if (item.itemList && Array.isArray(item.itemList) && item.itemList.length > 0) {
      // 如果有 itemList，将 itemList 中的每一项添加到结果中
      result.push(...item.itemList)
    } else {
      // 没有 itemList，直接添加原对象
      result.push(item)
    }
  }
  
  return result
}


/**
 * 确认选择
 */
const handleConfirm = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请至少选择一个项目");
    return;
  }
  // 使用 computed 计算处理后的数据
   const processedData = computed(() => flattenArray(selectedRows.value))
   console.log(processedData,'processedData');
  emits("confirm", processedData.value);
  visible.value = false;
};



/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  searchKeyword.value = "";
  selectedRows.value = [];
  tableData.value = [];
  groupId.value = "";
};

defineExpose({
  open
});
</script>

<style scoped lang="scss"></style>
