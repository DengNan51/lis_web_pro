<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-18 15:17:31
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-02 15:11:29
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Xmdy.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex justify-start items-center mb-2">
      <el-button type="primary" @click="addBlankRow" :icon="Plus">新增</el-button>
      <el-button type="primary" @click="triggerSave">保存</el-button>
      <el-button type="danger" plain @click="deleteSelected">删除</el-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tblRef" class="flex-1" :columns="columns" :pagination-is-show="false" :is-show-selection="true" :get-list-api="getListApi" @handleSelectionChange="onSelectionChange">
        <template #type="{ row }">
          <el-select v-model="row.type" placeholder="请选择" :disabled="!row._editable" style="width: 100%">
            <el-option v-for="opt in typeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </template>
        <template #content="{ row }">
          <el-input v-model="row.content" :disabled="!row._editable" placeholder="请输入短语内容" />
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { cloneDeep } from "lodash";
import { xmsz_xmdy_save, xmsz_xmdy_del, xmsz_xmdy_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { Plus } from "@element-plus/icons-vue";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["save"]);

const tblRef = ref(null);
const selectedRows = ref([]);
const columns = [
  { prop: "type", label: "类型", minWidth: 120 },
  { prop: "content", label: "短语内容", minWidth: 320 }
];
const typeOptions = [
  { label: "备注", value: "0" },
  { label: "结果", value: "1" }
];

// 查询项目短语列表，并补齐表格编辑态字段
const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 999;
  const keyword = "";
  const itemId = props.selectedId;
  const res = await xmsz_xmdy_getTableList({ pageNum, pageSize, keyword, itemId });
  const records = res?.data?.records?.map((r) => ({ ...r, type: r.type, _editable: false })) || [];
  return { code: res?.code ?? 200, data: { records, total: res?.data?.total ?? records.length } };
};

const onSelectionChange = (rows) => {
  selectedRows.value = rows;
};
const addBlankRow = () => {
  tblRef.value.tableData.push({ id: "", type: "0", content: "", _editable: true });
};
const reset = () => {
  tblRef.value?.getList({}, true);
};
const deleteSelected = async () => {
  if (!selectedRows.value.length) return ElMessage.error("请勾选要删除的数据！");
  try {
    await ElMessageBox.confirm("确认删除选中的数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const ids = selectedRows.value.map((r) => r.id);
    const res = await xmsz_xmdy_del({ ids });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      tblRef.value?.getList({}, true);
    }
  } catch (e) {}
};
const triggerSave = async () => {
  const rows = cloneDeep(tblRef.value.tableData || []);
  // 仅保存已填写内容的短语，并带上后端新增的类型字段
  const payload = rows.filter((r) => (r.content ?? "").trim() !== "").map((r) => ({ id: r.id || null, itemId: props.selectedId, type: r.type, content: r.content }));
  if (!payload.length) return ElMessage.warning("无可保存数据");
  try {
    const res = await xmsz_xmdy_save(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      tblRef.value?.getList({}, true);
    }
  } catch (e) {}
};
watch(
  () => props.selectedId,
  (newVal, oldVal) => {
    if (newVal) {
      tblRef.value?.getList({}, true);
    }
  }
);
onMounted(() => {
  if (props.selectedId) {
    tblRef.value?.getList({}, true);
  }
});
defineExpose({});
</script>

<style scoped></style>
