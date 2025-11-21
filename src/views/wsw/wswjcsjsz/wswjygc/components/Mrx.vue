<template>
  <div class="h-full w-full flex flex-col overflow-hidden min-h-0">
    <!-- 顶部工具栏 -->
    <div class="flex justify-between items-center gap-2 pb-2">
      <el-input v-model="query.keyword" placeholder="请输入你需要搜索的默认项名称" clearable @change="refreshTable(true)" class="w-[300px]" />
      <div class="flex gap-2">
        <el-button type="primary" @click="addRow">新增</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </div>
    </div>

    <!-- 上：默认项表格（ShowTable），自适应高度 -->
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable ref="mainRef" class="h-full" :columns="mainColumns" :get-list-api="getMainList" :pagination-is-show="false">
        <template #use="{ row }"><el-checkbox v-model="row.use" /></template>
        <template #report="{ row }"><el-checkbox v-model="row.report" /></template>
        <template #orderNo="{ row }"><el-input v-model="row.orderNo" /></template>
        <template #common="{ row }"><el-checkbox v-model="row.common" /></template>
        <template #defaultValue="{ row }"><el-input v-model="row.defaultValue" /></template>
        <template #appendResult="{ row }"><el-checkbox v-model="row.appendResult" /></template>
        <template #noEmpty="{ row }"><el-checkbox v-model="row.noEmpty" /></template>
      </ShowTable>
    </div>

    <div class="mt-3 mb-2 font-bold">染色判定默认常用项常用项</div>

    <!-- 下：常用项表格（ShowTable），自适应高度 -->
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable ref="subRef" class="h-full" :columns="subColumns" :get-list-api="getSubList" :pagination-is-show="true">
        <template #warnLevel="{ row }">
          <el-select v-model="row.warnLevel" style="width: 100%">
            <el-option label="正常" value="正常" />
            <el-option label="警告" value="警告" />
          </el-select>
        </template>
        <template #reportType="{ row }">
          <el-select v-model="row.reportType" style="width: 100%">
            <el-option label="阴性" value="阴性" />
            <el-option label="阳性" value="阳性" />
          </el-select>
        </template>
        <template #specItem="{ row }">
          <el-select v-model="row.specItem" style="width: 100%">
            <el-option label="—" value="" />
          </el-select>
        </template>
        <template #specSampleType="{ row }">
          <el-select v-model="row.specSampleType" style="width: 100%">
            <el-option label="—" value="" />
          </el-select>
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref,watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";
const props = defineProps({ leftTableItem: { type: Object, default: () => ({}) } });
// 数据源（本地 mock 存在内存）
const mainData = reactive([
  { id: 1, name: "染色方法", displayName: "染色方法", use: false, report: false, orderNo: 1, common: false, defaultValue: "", appendResult: false, noEmpty: false },
  { id: 2, name: "染色判定", displayName: "染色判定", use: false, report: false, orderNo: 2, common: false, defaultValue: "", appendResult: false, noEmpty: false }
]);
const subData = reactive([
  { id: 1, result: "正常", warnLevel: "正常", reportType: "阴性", specItem: "", specSampleType: "" },
  { id: 2, result: "阴性", warnLevel: "警告", reportType: "阳性", specItem: "", specSampleType: "" },
  { id: 3, result: "阳性", warnLevel: "警告", reportType: "阳性", specItem: "", specSampleType: "" }
]);

// ShowTable 列
const mainColumns = [
  { type: "index", label: "序号", width: 60 },
  { prop: "name", label: "默认项", minWidth: 140 },
  { prop: "displayName", label: "默认项显示名称", minWidth: 160 },
  { prop: "use", label: "使用", width: 80 },
  { prop: "report", label: "报告", width: 80 },
  { prop: "orderNo", label: "显示次序", width: 100 },
  { prop: "common", label: "常用值", width: 90 },
  { prop: "defaultValue", label: "默认值", width: 120 },
  { prop: "appendResult", label: "结果叠加", width: 100 },
  { prop: "noEmpty", label: "报告值不允许为空", width: 140 }
];

const subColumns = [
  { type: "index", label: "序号", width: 60 },
  { prop: "result", label: "结果值", minWidth: 120 },
  { prop: "warnLevel", label: "警示级别", width: 120 },
  { prop: "reportType", label: "报阳类型", width: 120 },
  { prop: "specItem", label: "特定项目", width: 140 },
  { prop: "specSampleType", label: "特定样本类型", width: 160 }
];

const mainRef = ref();
const subRef = ref();
watch(()=>props.leftTableItem,(v)=>{
  if(v.id){
    query.keyword = ''
    refreshTable()
    subRef.value?.getList({}, false);
  }
})
// ShowTable 数据函数
const getMainList = async (params) => {
  const page = params?.currentPage || params?.pageIndex || 1;
  const size = params?.pageSize || 20;
  const start = (page - 1) * size;
  const end = start + size;
  const records = mainData.slice(start, end);
  return { code: 200, data: { records, total: mainData.length } };
};
const getSubList = async (params) => {
  const page = params?.currentPage || params?.pageIndex || 1;
  const size = params?.pageSize || 20;
  const start = (page - 1) * size;
  const end = start + size;
  const records = subData.slice(start, end);
  return { code: 200, data: { records, total: subData.length } };
};

// 动作
const addRow = () => {
  mainData.push({ id: Date.now(), name: "", displayName: "", use: false, report: false, orderNo: mainData.length + 1, common: false, defaultValue: "", appendResult: false, noEmpty: false });
  mainRef.value?.getList({}, false);
};

const getData = () => ({ mrx: JSON.parse(JSON.stringify(mainData)), mrxCommon: JSON.parse(JSON.stringify(subData)) });

const query = reactive({ keyword: "" });
const refreshTable = (reset = false) => mainRef.value?.getList({ keyword: query.keyword }, reset);
const save = () => {
  //调接口
  ElMessage.success("保存成功（Mock）");
  refreshTable();
};
</script>

<style scoped></style>
