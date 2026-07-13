<!--
 * @Description: 新增项目弹框
-->
<template>
  <el-dialog v-model="visible" title="新增项目" width="900px" :close-on-click-modal="false" @close="handleClose">
    <!-- 搜索框 -->
    <div class="mb-4">
      <el-input v-model="searchKeyword" placeholder="项目名称/编码/简码/英文名称" clearable class="w-full" @input="handleSearch" @keyup.enter="handleSearchImmediate">
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <!-- 项目表格 -->
    <div class="h-[500px]">
      <ShowTable ref="tableRef" :columns="columns" :data="tableData" :pagination-is-show="false" :index-type="true" :is-show-selection="true" :highlight-current-row="false" @handleSelectionChange="handleSelectionChange" />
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
import {
  ybjy_ty_ybjg_unsetList, //查询样本未添加项目
  ybjy_ty_ybjg_addItem //新增项目
} from "@/api/server/ybjy/ybjy_right_ljz";
const emits = defineEmits(["success"]);

// 防抖定时器
let searchTimer = null;

const visible = ref(false);
const loading = ref(false);
const tableRef = ref();
const searchKeyword = ref("");
const selectedRows = ref([]);
const sampleData = ref(null);
const testGroupId = ref("");

// 表格列配置
const columns = computed(() => [
  { prop: "code", label: "项目编码", minWidth: 100, showOverflowTooltip: true },
  { prop: "tname", label: "项目名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "enName", label: "英文名称", minWidth: 120, showOverflowTooltip: true }
]);

// 项目数据
const tableData = ref([]);

/**
 * 打开弹窗
 */
const open = (sample, groupId) => {
  sampleData.value = sample;
  testGroupId.value = groupId;
  visible.value = true;
  searchKeyword.value = "";
  selectedRows.value = [];
  tableData.value = [];

  // 调用接口获取项目列表
  loadItemList();
};

/**
 * 加载未添加项目列表
 * @param {string} keyword - 搜索关键词（可选）
 */
const loadItemList = async (keyword = "") => {
  if (!sampleData.value?.id) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    loading.value = true;
    const params = {
      sampleId: sampleData.value.id,
      testGroupId: testGroupId.value,
      keyword :keyword
    };
  
    
    const res = await ybjy_ty_ybjg_unsetList(params);

    if (res.code === 200 && res.data) {
      tableData.value = res.data;
    } else {
      ElMessage.error(res.message || "查询项目列表失败");
      tableData.value = [];
    }
  } catch (error) {
    console.error("查询项目列表失败:", error);
    ElMessage.error(error?.message || "查询项目列表失败");
    tableData.value = [];
  } finally {
    loading.value = false;
  }
};

/**
 * 搜索（防抖处理）
 */
const handleSearch = () => {
  // 清除之前的定时器
  if (searchTimer) {
    clearTimeout(searchTimer);
  }
  
  // 设置新的定时器，500ms 后执行搜索
  searchTimer = setTimeout(() => {
    loadItemList(searchKeyword.value);
  }, 500);
};

// 回车立即搜索
const handleSearchImmediate = () => {
  if (searchTimer) {
    clearTimeout(searchTimer);
  }
  loadItemList(searchKeyword.value);
};

/**
 * 表格多选回调
 */
const handleSelectionChange = (rows) => {
  selectedRows.value = rows;
};

/**
 * 确认选择并调用新增项目接口
 */
const handleConfirm = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请至少选择一个项目");
    return;
  }

  if (!sampleData.value?.id) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    loading.value = true;

    // 调用新增项目接口
    const itemIds = selectedRows.value.map((item) => {
      return { itemId: item.id };
    });
    const res = await ybjy_ty_ybjg_addItem({
      itemIds: itemIds,
      sampleId: sampleData.value.id
    });

    if (res.code === 200) {
      ElMessage.success("新增项目成功");
      visible.value = false;
      // 通知父组件刷新表格
      emits("success");
    } else {
      ElMessage.error(res.message || "新增项目失败");
    }
  } catch (error) {
    console.error("新增项目失败:", error);
    ElMessage.error(error?.message || "新增项目失败");
  } finally {
    loading.value = false;
  }
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  searchKeyword.value = "";
  selectedRows.value = [];
  tableData.value = [];
  sampleData.value = null;
  testGroupId.value = "";
};

defineExpose({
  open
});
</script>

<style scoped lang="scss"></style>
