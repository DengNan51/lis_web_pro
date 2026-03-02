<script setup>
import { computed, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const visible = ref();

const tables = ref([]);

const columns = computed(() => [
  {
    prop: "操作",
    label: "操作",
    width: "120"
  },
  {
    prop: "操作人",
    label: "操作人",
    width: "100"
  },
  {
    prop: "工号",
    label: "工号",
    width: "100"
  },
  {
    prop: "所属机构",
    label: "所属机构",
    width: "180"
  },
  {
    prop: "所属科室",
    label: "所属科室",
    width: "120"
  },
  {
    prop: "操作时间",
    label: "操作时间",
    width: "180"
  },
  {
    prop: "IP",
    label: "IP",
    width: "120"
  }
]);

const getData = () => {

}

const open = () => {
  visible.value = true;
};

const resetData = () => {
  tables.value = [];
};

defineExpose({
  open
});
</script>

<template>
  <el-dialog v-model="visible" title="条码示踪" destroy-on-close close-on-click-modal @close="resetData()">
    <div class="flex h-[60vh]">
      <ShowTable ref="tableRef" :columns="columns" :data="tables" />
    </div>
  </el-dialog>
</template>

<style scoped lang="scss"></style>
