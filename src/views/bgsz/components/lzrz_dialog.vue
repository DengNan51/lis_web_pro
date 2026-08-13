<script setup>
import { computed, nextTick, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { getLogList } from "@/api/server/bgsz/bgsz.js";

const visible = ref();

const columns = computed(() => [
  {
    prop: "action",
    label: "操作",
    width: "120"
  },
  {
    prop: "createByName",
    label: "操作人",
    width: "100"
  },
  {
    prop: "username",
    label: "工号",
    width: "100"
  },
  {
    prop: "orgName",
    label: "所属机构",
    width: "180"
  },
  {
    prop: "deptName",
    label: "所属科室",
    width: "120"
  },
  {
    prop: "createTime",
    label: "操作时间",
    width: "180"
  },
  {
    prop: "ip",
    label: "IP",
    width: "120"
  }
]);

const sampleInfo = ref(null);

const getData = (params) => {
  return getLogList({
    ...params,
    labApplyId: sampleInfo.value?.id || ""
  });
};

const tableRef = ref();

const open = (row) => {
  sampleInfo.value = row;
  visible.value = true;
  nextTick(() => {
    tableRef.value.getList();
  });
};

defineExpose({
  open
});
</script>

<template>
  <el-dialog v-model="visible" title="流转日志" destroy-on-close close-on-click-modal>
    <div class="flex h-[60vh]">
      <ShowTable ref="tableRef" :columns="columns" :getListApi="getData" />
    </div>
  </el-dialog>
</template>

<style scoped lang="scss"></style>
