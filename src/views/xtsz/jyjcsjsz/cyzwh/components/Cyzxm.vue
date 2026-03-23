<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-17 14:28:47
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-08 17:43:56
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\cyzwh\components\Cyzxm.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex items-center gap-2 pb-2">
      <el-input class="w-[320px]" v-model="keyword" placeholder="请输入你需要搜索的项目名称" clearable @change="$refs.tbl?.getList({}, true)" />
      <el-button type="primary" @click="$refs.tbl?.getList({}, true)">查询</el-button>
      <div class="ml-auto flex">
        <!-- 删除下面表格勾选行的数据 -->
        <el-button type="danger" plain @click="deleteSelectedRows">删除</el-button>
        <el-button type="primary" @click="openDialog">关联项目</el-button>
      </div>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tbl" class="flex-1" :columns="columns" :pagination-is-show="true" :is-show-selection="true" :get-list-api="getListApi" @handleSelectionChange="onSelectionChange">
        <template #sampleUniqueFlag="{ row }">
          {{ row.sampleUniqueFlag === 1 ? "是" : "否" }}
        </template>
      </ShowTable>
    </div>
    <DialogGlxm ref="dialogRef_glxm" :group-id="props.selectedId" :group-name="props.leftTableItem?.tname" @success="tbl?.getList({}, true)" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import DialogGlxm from "./Dialog_glxm.vue";
import { ElMessageBox, ElMessage } from "element-plus";
import { cyzgl_getTableList, cyzgl_del } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  leftTableItem: { type: Object, default: () => ({}) }
});

const keyword = ref("");
const selectedRow = ref(null);
const columns = [
  { prop: "itemName", label: "项目名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "enName", label: "英文名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "itemCode", label: "项目编码", width: 120 },
  { prop: "sampleUniqueFlag", label: "采样唯一", width: 120 }
];
const tbl = ref(null);
const dialogRef_glxm = ref(null);
const getListApi = async (params) => {
  const res = await cyzgl_getTableList({
    keyword: keyword.value,
    groupId: props.selectedId,
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20
  });
  return res;
};
const openDialog = () => {
  dialogRef_glxm.value?.open();
};
const onSelectionChange = (rows) => {
  selectedRow.value = rows;
};
const handleSave_glxm = (payload) => {
  // 弹窗返回（groupId, items），一并上抛
};
const deleteSelectedRows = async () => {
  if (!selectedRow.value?.length) return ElMessage.warning("请选择要删除的数据");
  //二次确认
  ElMessageBox.confirm("确定删除选中的数据吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(async () => {
      if (!props.selectedId) return ElMessage.warning("请选择右侧采样组");
      let ids = selectedRow.value.map((item) => item.id);
      await cyzgl_del({ ids });
      ElMessage.success("删除成功");
      tbl.value?.getList({}, true);
    })
    .catch(() => {
      //catch error
    });
};
watch(
  () => props.selectedId,
  () => {
    tbl.value?.getList({ keyword: keyword.value, groupId: props.selectedId }, true);
  }
);
onMounted(() => {
  tbl.value?.getList({ keyword: keyword.value, groupId: props.selectedId }, true);
});
</script>

<style scoped></style>
