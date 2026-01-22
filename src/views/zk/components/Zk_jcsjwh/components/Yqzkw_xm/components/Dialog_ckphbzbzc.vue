<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 10:00:00
 * @Description: 查看批号靶值标准差弹框
-->
<template>
  <el-dialog :model-value="visible" title="查看批号靶值标准差" width="1000px" :close-on-click-modal="false" @close="onClose">
    <div class="h-[50vh] flex flex-col">
      <div class="flex-1 min-h-0">
        <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="true"
          :get-list-api="getListApi" />
      </div>
    </div>
    <!-- <template #footer>
      <el-button @click="onClose">关闭</el-button>
    </template> -->
  </el-dialog>
</template>

<script setup>
import { ref, nextTick, computed } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { yqzkw_getBatchTargetStdDev } from "@/api/server/zk/Zkjcsjwh.js";
import dayjs from "dayjs"
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  itemId: { type: [String, Number], default: null }
});
const visible = ref(false);
const tableRef = ref(null);

// 列配置
const columns = computed(() => {
  return [
    { prop: "batchName", label: "批号", width: 140 },
    { prop: "targetValue", label: "靶值", width: 120 },
    { prop: "stdDev", label: "标准差", width: 120 },
    { prop: "targetValueStartDate", label: "靶值开始日期", minWidth: 160, format: (row) => dayjs(row.targetValueStartDate).format('YYYY-MM-DD') },
    { prop: "targetValueEndDate", label: "靶值截至时间", minWidth: 160, format: (row) => dayjs(row.targetValueStartDate).format('YYYY-MM-DD') }
  ]
});

// 获取列表数据（Mock）
const getListApi = async (params) => {
  let res = await yqzkw_getBatchTargetStdDev({
    instQcMatId: props.selectedId,
    itemId: props.itemId,//项目id
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10
  });
  return res;
};

const open = async () => {
  visible.value = true;
  await nextTick()
  await tableRef.value?.getList({}, true);
};

const onClose = () => {
  visible.value = false;
};

defineExpose({ open });
</script>

<style scoped>
:deep(.el-dialog__body) {
  overflow: hidden;
}
</style>
