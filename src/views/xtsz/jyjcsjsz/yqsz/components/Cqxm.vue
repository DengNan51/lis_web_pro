<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-26 18:13:24
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-07 16:04:28
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\yqsz\components\Cqxm.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full flex flex-col">
    <div class="mb-2 flex justify-end items-center gap-2">
      <!-- 编辑/取消 -->
      <el-button v-if="isEditing" type="primary" @click="handleBatchSave">保存</el-button>
      <!-- <el-button v-if="isEditing" @click="handleCancelEdit">取消</el-button> -->
      <el-button v-if="!isEditing" type="primary" @click="handleEditMode">编辑</el-button>
      <el-button type="danger" plain :disabled="!selection.length" @click="handleBatchDelete">删除</el-button>
      <el-button type="primary" @click="openDialog">关联项目</el-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tbl" :columns="columns" :get-list-api="getListApi" :is-show-selection="true" :pagination-is-show="false" :page-size="10" @handleSelectionChange="(rows) => (selection = rows || [])">
        <!-- 检测方法 -->
        <template #testMethod="{ row }">
          <el-select
            v-if="isEditing"
            v-model="row.testMethod"
            class="w-full"
            placeholder="请选择检测方法"
            filterable
            @change="
              () => {
                row.testMethodName = dicts.test_method.find((item) => item.value == row.testMethod)?.name;
              }
            "
          >
            <el-option v-for="item in dicts.test_method" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
          <span v-else>{{ row.testMethodName || dicts.test_method.find((item) => item.value == row.testMethod)?.name }}</span>
        </template>
        <!-- 通道号 -->
        <template #channelNo="{ row }">
          <el-input v-if="isEditing" v-model="row.channelNo" placeholder="请输入通道号" />
          <span v-else>{{ row.channelNo }}</span>
        </template>
        <!-- 备用通道号复选框 -->
        <template #standChannelNo="{ row }">
          <el-checkbox v-model="row.standChannelNo" :disabled="!isEditing" :true-value="1" :false-value="0" />
        </template>
        <!-- 双向稀释倍数 -->
        <template #bothDiluentTimes="{ row }">
          <el-input v-if="isEditing" v-model="row.bothDiluentTimes" placeholder="请输入倍数" />
          <span v-else>{{ row.bothDiluentTimes }}</span>
        </template>
      </ShowTable>
    </div>
    <DialogGlxm ref="dlgRef" @success="tbl?.getList({}, true)" :selectedId="props.selectedId" :selectedRow="props.selectedRow" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { ElMessageBox, ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import DialogGlxm from "./Dialog_glxm.vue";
import { yqsz_yqxm_del, yqsz_yqxm_getTableList, yqsz_yqxm_updateTableItem } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { useDicts } from "@/hooks/useDicts";
const dlgRef = ref(null);
const { dicts } = useDicts(["test_method"]);
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
  disabledDelete: { type: Boolean, default: false }
});

const tbl = ref(null);
const selection = ref([]);
const keyword = ref("");
const isEditing = ref(false); // 全局编辑状态
const originalTableData = ref([]); // 保存原始表格数据用于取消

const columns = [
  { prop: "itemCode", label: "项目编码", width: 120 },
  { prop: "itemName", label: "项目名称", minWidth: 160 },
  { prop: "channelNo", label: "通道号", width: 120 },
  { prop: "testMethod", label: "检测方法", width: 120 },
  { prop: "standChannelNo", label: "备用通道号", width: 90 },
  { prop: "bothDiluentTimes", label: "双向稀释倍数", width: 140 }
];

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = 9999;
  const offset = (pageNum - 1) * pageSize;
  const kw = keyword.value || undefined;
  const instrumentId = props.selectedId || undefined;
  const res = await yqsz_yqxm_getTableList({ pageNum, pageSize, offset, keyword: kw, instrumentId });
  return res;
};

/**
 * 进入编辑模式
 */
const handleEditMode = () => {
  // 保存当前表格数据（深拷贝）
  const tableData = tbl.value?.tableData || [];
  originalTableData.value = JSON.parse(JSON.stringify(tableData));

  // 进入编辑状态
  isEditing.value = true;
};

/**
 * 批量保存
 */
const handleBatchSave = async () => {
  try {
    const tableData = tbl.value?.tableData || [];

    // 构建保存数据
    const saveData = tableData.map((row) => ({
      ...row,
      channelNo: row.channelNo?.trim(),
      instrumentId: props.selectedId
    }));

    const res = await yqsz_yqxm_updateTableItem(saveData);

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      // 退出编辑状态
      isEditing.value = false;
      originalTableData.value = [];
      // 刷新列表
      tbl.value?.getList({}, true);
    }
  } catch (error) {
    console.error("保存失败:", error);
  }
};

/**
 * 取消编辑
 */
const handleCancelEdit = () => {
  // 恢复原始数据
  if (originalTableData.value.length > 0 && tbl.value?.tableData) {
    tbl.value.tableData.splice(0, tbl.value.tableData.length, ...JSON.parse(JSON.stringify(originalTableData.value)));
  }

  // 退出编辑状态
  isEditing.value = false;
  originalTableData.value = [];
};

/**
 * 批量删除
 */
const handleBatchDelete = async () => {
  if (!selection.value.length) {
    ElMessage.warning("请先勾选要删除的数据");
    return;
  }

  try {
    await ElMessageBox.confirm(`确认删除选中的 ${selection.value.length} 条记录吗？`, "提示", {
      type: "warning",
      confirmButtonText: "确认",
      cancelButtonText: "取消"
    });

    const ids = selection.value.map((item) => item.id);
    const res = await yqsz_yqxm_del({ ids });

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      selection.value = [];
      tbl.value?.getList({}, true);
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("删除失败:", error);
    }
  }
};

const openDialog = () => {
  dlgRef.value?.open();
};
watch(
  () => props.selectedId,
  () => {
    tbl.value?.getList({ instrumentId: props.selectedId }, true);
  }
);
onMounted(() => {
  tbl.value?.getList({ instrumentId: props.selectedId }, true);
});
defineExpose({});
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
