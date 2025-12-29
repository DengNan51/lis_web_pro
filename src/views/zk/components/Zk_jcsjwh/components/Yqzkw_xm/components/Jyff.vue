<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 10:00:00
 * @Description: 仪器质控物-项目 检验方法
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex-1 min-h-0">
      <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="true" :get-list-api="getListApi">
        <template #testMethod="{ row }">
          <el-select
            v-model="row.testMethod"
            placeholder="请选择"
            class="w-full"
            :disabled="row.editFlag"
            v-if="!row.editFlag"
            @change="
              () => {
                row.testMethodName = row.testMethod;
              }
            "
          >
            <el-option v-for="item in dicts.test_method" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
          <span v-else>{{ row.testMethodName || "-" }}</span>
        </template>
        <template #resultUnit="{ row }">
          <el-select
            v-model="row.resultUnit"
            placeholder="请选择"
            class="w-full"
            filterable
            allow-create
            default-first-option
            :disabled="row.editFlag"
            v-if="!row.editFlag"
            @change="
              () => {
                row.resultUnitName = row.resultUnit;
              }
            "
          >
            <el-option v-for="item in dicts.item_result_unit" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
          <span v-else>{{ row.resultUnitName || "-" }}</span>
        </template>
        <template #operate="{ row }">
          <el-button link size="small" type="primary" @click="handleEdit(row)" v-if="row.editFlag">编辑</el-button>
          <el-button link size="small" type="primary" @click="handleSave(row)" v-else>保存</el-button>
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";
import { useDicts } from "@/hooks/useDicts";
const { dicts } = useDicts(["test_method", "item_result_unit"]);
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});

const tableRef = ref(null);

// 列配置
const columns = [
  { prop: "itemName", label: "项目名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "itemShortName", label: "项目简称", minWidth: 120 },
  { prop: "testMethod", label: "默认检验方法", minWidth: 200 },
  { prop: "resultUnit", label: "默认结果单位", minWidth: 200 },
  { prop: "operate", label: "操作", width: 100, fixed: "right" }
];

const getListApi = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: {
          records: [
            {
              id: 1,
              itemName: "白细胞",
              itemShortName: "WBC",
              testMethod: "default",
              resultUnit: "default",
              editFlag: true
            },
            {
              id: 2,
              itemName: "红细胞",
              itemShortName: "RBC",
              testMethod: "default",
              resultUnit: "default",
              editFlag: true
            }
          ],
          total: 2
        }
      });
    }, 200);
  });
};
const handleEdit = (row) => {
  //如果存在未保存的提示先保存
  if (tableRef.value.tableData.some((item) => !item.editFlag)) {
    ElMessage.warning("请先保存未保存的数据");
    return;
  }
  row.editFlag = false;
};
const handleSave = async (row) => {
  try {
    // TODO: 调用保存接口
    // await api.save({ zkwId: props.selectedId, items: tableData.value });
    ElMessage.success("保存成功");
    row.editFlag = true;
    tableRef.value?.getList({ id: props.selectedId }, true);
  } catch (e) {
    console.error(e);
  }
};
// 监听 selectedId 变化
watch(
  () => props.selectedId,
  () => {
    tableRef.value?.getList({ id: props.selectedId }, true);
  },
  { immediate: false }
);
onMounted(() => {
  tableRef.value?.getList({ id: props.selectedId }, true);
});
</script>

<style scoped></style>
