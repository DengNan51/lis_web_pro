<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-18 09:24:11
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-18 14:44:07
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\jyzsz\components\Xzdy.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex justify-end items-center mb-2">
      <!-- 删除 表格勾选的行 二次确认 -->
      <el-button type="danger" plain @click="deleteSelected">删除</el-button>
      <!-- 添加 前端添加-->
      <el-button type="primary" @click="addBlankRow">添加</el-button>
      <!-- 保存 -->
      <el-button type="primary" @click="triggerSave">保存</el-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tblRef" class="flex-1" :columns="columns" :pagination-is-show="true" :is-show-selection="true" :get-list-api="getListApi" @handleSelectionChange="onSelectionChange">
        <template #type="{ row }">
          <el-select v-model="row.type" placeholder="请选择" :disabled="!row._editable" style="width: 100%">
            <el-option v-for="opt in typeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </template>
        <template #content="{ row }">
          <el-input v-model="row.content" :disabled="!row._editable" placeholder="请输入内容" />
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { cloneDeep } from "lodash";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["save"]);
const columns = [
  { prop: "type", label: "短语类型", minWidth: 180 },
  { prop: "content", label: "短语内容", minWidth: 320 }
];
const typeOptions = [
  { label: "样本备注", value: "sampleRemark" },
  { label: "复查说明", value: "recheckDesc" },
  { label: "检验评语", value: "examComment" }
];
const addBlankRow = () => {
  tblRef.value.tableData.push({ id: "", type: "sampleRemark", content: "", _editable: true });
};

const triggerSave = async () => {
  let saveData = cloneDeep(tblRef.value.tableData);
  console.log(saveData);
  try {
    // TODO: 调用接口保存 saveData 为该组的关联列表
    ElMessage.success("保存成功");
    emits("save");
  } catch (e) {
    ElMessage.error("保存失败");
  }
};
const tblRef = ref(null);
const reset = () => {
  tblRef.value?.getList({}, true);
};
const deleteSelected = async () => {
  if (!selectedRows.value.length) return ElMessage.error("请勾选要删除的数据！");
  try {
    await ElMessageBox.confirm("确认删除选中的数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    // TODO: 删除 api selectedRows.value
    ElMessage.success("删除成功");
    tblRef.value?.getList({}, true);
  } catch (e) {}
};
const selectedRows = ref([]);
const onSelectionChange = (rows) => {
  selectedRows.value = rows;
};
const getListApi = async (params) => {
  // Mock phrases bound to current group
  const USE_MOCK = true;
  if (USE_MOCK) {
    const MOCK = Array.from({ length: 8 }).map((_, i) => ({
      id: i + 1,
      type: i % 3 === 0 ? "sampleRemark" : i % 3 === 1 ? "recheckDesc" : "examComment",
      content: `示例短语 ${i + 1}`,
      _editable: false
    }));
    const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20);
    const records = MOCK.slice(start, start + (params?.pageSize || 20));
    return { code: 200, data: { records, total: MOCK.length } };
  }
  // TODO: 替换为真实接口，基于 props.selectedId 查询该组短语
  return { code: 200, data: { records: [], total: 0 } };
};

defineExpose({ addBlankRow, triggerSave, reset });
</script>

<style scoped></style>
