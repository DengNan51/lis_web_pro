<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-26 18:13:24
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-08 14:21:24
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\yqsz\components\Cqxm.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full flex flex-col">
    <div class="mb-2 flex justify-end items-center gap-2">
      <el-button type="danger" plain :disabled="!selection.length" @click="onDelete">删除</el-button>
      <el-button type="primary" @click="openDialog">关联项目</el-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tbl" :columns="columns" :get-list-api="getListApi" :is-show-selection="true" :pagination-is-show="true" :page-size="10" @handleSelectionChange="(rows) => (selection = rows || [])" />
    </div>
    <DialogGlxm ref="dlgRef" @success="tbl?.getList({}, true)" :selectedId="props.selectedId" />
  </div>
</template>

<script setup>
import { ref, watch,onMounted } from "vue";
import { ElMessageBox, ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import DialogGlxm from "./Dialog_glxm.vue";
import {yqsz_yqxm_del,yqsz_yqxm_getTableList} from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
const dlgRef = ref(null);
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  disabledDelete: { type: Boolean, default: false }
});

const tbl = ref(null);
const selection = ref([]);
const keyword = ref("");
const columns = [
  { prop: "itemCode", label: "项目编码", width: 120 },
  { prop: "itemName", label: "项目名称", minWidth: 160 },
  { prop: "channel", label: "通道号", width: 120 },
  { prop: "backupChannel", label: "备用通道号", width: 140 },
  { prop: "dilutionFactor", label: "双向稀释倍数", width: 140 },
];

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 10;
  const offset = (pageNum - 1) * pageSize;
  const kw = keyword.value || undefined;
  const instrumentId = props.selectedId || undefined;
  const res = await yqsz_yqxm_getTableList({ pageNum, pageSize, offset, keyword: kw, instrumentId });
  return res;
};

const onDelete = async () => {
  console.log(selection.value,'selection.value');
  if (!selection.value.length) return;
  await ElMessageBox.confirm(`确认删除选中的 ${selection.value.length} 条记录吗？`, "提示", 
  {
     type: "warning" ,
     confirmButtonText: "确认",    // 确认按钮文字
     cancelButtonText: "取消",     // 取消按钮文字
  
  });
  const ids = selection.value.map((r) => r.id);
  const res = await yqsz_yqxm_del({ ids });
  if (res?.code === 0 || res?.code === 200) {
    tbl.value?.getList({}, true);
    selection.value = [];
    ElMessage.success("删除成功");
  }
};

const openDialog = () => {
  dlgRef.value?.open();
};
watch(() => props.selectedId, () => {
  tbl.value?.getList({ instrumentId: props.selectedId }, true);
});
onMounted(() => {
  tbl.value?.getList({ instrumentId: props.selectedId, }, true);
});
defineExpose({});
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
