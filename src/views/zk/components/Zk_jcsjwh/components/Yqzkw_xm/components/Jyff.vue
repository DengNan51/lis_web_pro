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
                row.testMethodName = dicts.qc_default_check_method.find(item => item.value === row.testMethod)?.name;
              }
            "
          >
            <el-option v-for="item in dicts.qc_default_check_method" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
          <span v-else>{{ dicts.qc_default_check_method.find(item => item.value === row.testMethod)?.name }}</span>
        </template>
        <template #defaultResultUnit="{ row }">
          <el-select v-model="row.defaultResultUnit" placeholder="请选择" class="w-full" filterable allow-create default-first-option :disabled="row.editFlag" v-if="!row.editFlag">
            <el-option v-for="item in resultUnitOptions" :key="item" :label="item" :value="item" />
          </el-select>
          <span v-else>{{ row.defaultResultUnit }}</span>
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
import {
  yqzkw_getProjectList, //质控项目/检验方法/质控项目审核设置/质控项目质控规则---根据仪器质控物id分页查询项目
  yqzkw_addProject,
  yqzkw_editProject,
  yqzkw_deleteProject,
  yqzkw_getDefaultResultUnit //默认结果单位下拉数据
} from "@/api/server/zk/Zkjcsjwh.js";
import { useDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "qc_default_check_method" //检验方法
]);

const resultUnitOptions = ref([]); // 结果单位选项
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
  { prop: "defaultResultUnit", label: "默认结果单位", minWidth: 200 },
  { prop: "operate", label: "操作", width: 100, fixed: "right" }
];

const getListApi = async (params) => {
  if (!props.selectedId) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  const res = await yqzkw_getProjectList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    instQcMatId: props.selectedId
  });

  // 添加 editFlag 字段
  if (res?.data?.records) {
    res.data.records = res.data.records.map((item) => ({
      ...item,
      editFlag: true
    }));
  }

  return res;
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
    // 构造保存数据
    const payload = [
      {
        id: row.id,
        testMethod: row.testMethod,
        defaultResultUnit: row.defaultResultUnit
      }
    ];

    const res = await yqzkw_editProject(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      row.editFlag = true;
      tableRef.value?.getList({ id: props.selectedId }, true);
      loadResultUnitOptions();
    }
  } catch (e) {
    console.error(e);
  }
};
// 加载结果单位选项
const loadResultUnitOptions = async () => {
  try {
    const res = await yqzkw_getDefaultResultUnit();
    if (res?.data) {
      resultUnitOptions.value = res.data || [];
    }
  } catch (e) {
    console.error(e);
  }
};

// 监听 selectedId 变化
watch(
  () => props.selectedId,
  () => {
    if (props.selectedId) {
      tableRef.value?.getList({ id: props.selectedId }, true);
    }
  },
  { immediate: false }
);

onMounted(() => {
  loadResultUnitOptions();
  if (props.selectedId) {
    tableRef.value?.getList({ id: props.selectedId }, true);
  }
});
</script>

<style scoped></style>
