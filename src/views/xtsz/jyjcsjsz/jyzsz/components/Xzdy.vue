<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-18 09:24:11
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-09 13:49:29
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
      <zy-button type="primary" @click="triggerSave">保存</zy-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tblRef" class="flex-1" :columns="columns" :pagination-is-show="false" :is-show-selection="true" :get-list-api="getListApi" @handleSelectionChange="onSelectionChange">
        <template #type="{ row }">
          <el-select v-model="row.type" placeholder="请选择" :disabled="!row._editable" style="width: 100%">
            <el-option v-for="opt in typeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </template>
        <template #content="{ row }">
          <el-input v-model="row.content" :disabled="!row._editable" placeholder="请输入" />
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref,watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { cloneDeep } from "lodash";
import { jyzdy_save, jyzdy_del, jyzdy_getTableList } from '@/api/server/xtsz/jyjcsjsz/jyjcsjsz'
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
  const raw = cloneDeep(tblRef.value.tableData || [])
  const payload = raw.map(r => ({ id: r.id, groupId: props.selectedId, type: r.type, content: r.content }))
  if (!payload.length) return ElMessage.error('无可保存的数据')
  try {
    const res = await jyzdy_save(payload)
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      tblRef.value?.getList({ groupId: props.selectedId }, true)
    }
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
    const ids = selectedRows.value.map(r => r.id)
    const res = await jyzdy_del({ ids })
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      tblRef.value?.getList({ groupId: props.selectedId }, true);
    }
  } catch (e) {}
};
const selectedRows = ref([]);
const onSelectionChange = (rows) => {
  selectedRows.value = rows;
};
const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1
  const pageSize = 999
  const res = await jyzdy_getTableList({ pageNum, pageSize, groupId: props.selectedId })
  return res
};

watch(() => props.selectedId, (v) => {
  if (v) {
    reset()
  }
})
onMounted(() => {
  tblRef.value?.getList({ groupId: props.selectedId }, true)
})
defineExpose({ addBlankRow, triggerSave, reset });
</script>

<style scoped></style>
