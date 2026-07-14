<!--
 * @Description: 新增项目弹框v2
-->
<template>
  <el-dialog v-model="visible" title="新增项目" width="900px" :close-on-click-modal="false" @close="handleClose">
    <div class="mb-4">
      <el-input v-model="searchKeyword" placeholder="项目名称/编码/简码/英文名称" clearable class="w-full" @input="handleSearch" @keyup.enter="handleSearch">
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <div class="h-[500px]">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :data="filteredTableData"
        :pagination-is-show="false"
        :index-type="true"
        :highlight-current-row="true"
        @handleCurrentChange="handleCurrentChange"
      />
    </div>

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
  ybjg_unsetList, //一般结果-查询未添加项目
  ybjg_add //一般结果-新增项目
} from "@/api/server/ybjy/ybjy_right_wsw";

const emits = defineEmits(["success"]);

const visible = ref(false);
const loading = ref(false);
const tableRef = ref();
const searchKeyword = ref("");
const selectedRow = ref(null);
const sampleData = ref(null);
const testGroupId = ref("");
const tableData = ref([]);

/**
 * 表格列配置
 */
const columns = computed(() => [
  { prop: "code", label: "项目编码", minWidth: 100, showOverflowTooltip: true },
  { prop: "tname", label: "项目名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "nameShort", label: "简码", minWidth: 100, showOverflowTooltip: true },
  { prop: "enName", label: "英文名称", minWidth: 120, showOverflowTooltip: true }
]);

/**
 * 搜索后的项目列表
 */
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
const open = (sample, groupId) => {
  sampleData.value = sample;
  testGroupId.value = groupId;
  visible.value = true;
  searchKeyword.value = "";
  selectedRow.value = null;
  tableData.value = [];
  loadItemList();
};

/**
 * 查询未添加项目列表
 */
const loadItemList = async () => {
  if (!sampleData.value?.id) {
    ElMessage.warning("样本信息不完整");
    return;
  }
  try {
    loading.value = true;
    const res = await ybjg_unsetList({
      // sampleId: sampleData.value.id,
      testGroupId: testGroupId.value
    });
    if (res.code == 200 && res.data) {
      tableData.value = res.data;
      tableRef.value?.elTableRef?.setCurrentRow(null);
      return;
    }
    tableData.value = [];
    ElMessage.error(res.message || "查询项目列表失败");
  } catch (error) {
    console.error("查询项目列表失败:", error);
    ElMessage.error(error?.message || "查询项目列表失败");
    tableData.value = [];
  } finally {
    loading.value = false;
  }
};

/**
 * 搜索时清空当前选中项
 */
const handleSearch = () => {
  selectedRow.value = null;
  tableRef.value?.elTableRef?.setCurrentRow(null);
};

/**
 * 单选当前高亮行
 */
const handleCurrentChange = (row) => {
  selectedRow.value = row || null;
};

/**
 * 确认选择并调用新增项目接口
 */
const handleConfirm = async () => {
  if (!selectedRow.value?.id) {
    ElMessage.warning("请选择一个项目");
    return;
  }
  if (!sampleData.value?.id) {
    ElMessage.warning("样本信息不完整");
    return;
  }
  try {
    loading.value = true;
    const res = await ybjg_add({
      itemIds: [{ itemId: selectedRow.value.id }],
      sampleId: sampleData.value.id
    });
    if (res.code == 200 || res.code == 0) {
      ElMessage.success("新增项目成功");
      visible.value = false;
      emits("success");
      return;
    }
    ElMessage.error(res.message || "新增项目失败");
  } catch (error) {
    console.error("新增项目失败:", error);
    ElMessage.error(error?.message || "新增项目失败");
  } finally {
    loading.value = false;
  }
};

/**
 * 关闭弹窗并清空状态
 */
const handleClose = () => {
  visible.value = false;
  searchKeyword.value = "";
  selectedRow.value = null;
  tableData.value = [];
  sampleData.value = null;
  testGroupId.value = "";
  tableRef.value?.elTableRef?.setCurrentRow(null);
};

defineExpose({
  open
});
</script>

<style scoped lang="scss"></style>
