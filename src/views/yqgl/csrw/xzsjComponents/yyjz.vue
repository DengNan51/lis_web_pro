<template>
  <div class="flex-1 overflow-hidden flex flex-col gap-[8px]">
    <TitleShaw title="选择数据方式：选择已有就诊" :style="{ width: '260px', fontWeight: 'bold' }" />
    <div class="flex gap-[4px]">
      <el-text>就诊ID</el-text>
      <el-input class="w-[280px]" placeholder="请输入" clearable v-model="visitId" @change="getList" />
      <div class="ml-[16px]">
        <el-button @click="getList(true)">重置</el-button>
        <el-button type="primary" @click="getList()">查询</el-button>
      </div>
    </div>
    <div class="flex-1 overflow-hidden flex flex-col">
      <div class="flex-1 overflow-hidden flex flex-col mb-[16px] gap-[4px]">
        <TitleShaw title="查询结果" :style="{ width: '160px', fontWeight: 'bold' }" />
        <ShowTable class="flex-1 overflow-hidden" ref="tableRefXz" :getListApi="testQueryPatient" :columns="columns" :paginationIsShow="false" :indexType="false">
          <template #operate="{ row }">
            <el-button link size="small" type="primary" @click="xz(row)">选择</el-button>
          </template>
        </ShowTable>
      </div>
      <div class="flex-1 overflow-hidden flex flex-col gap-[4px]">
        <TitleShaw title="已添加单据" :style="{ width: '160px', fontWeight: 'bold' }" />
        <ShowTable class="flex-1 overflow-hidden" ref="tableRefYc" :columns="columns" :paginationIsShow="false" :indexType="false">
          <template #operate="{ row }">
            <el-button link size="small" type="danger" @click="yc(row)">移除</el-button>
          </template>
        </ShowTable>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, nextTick } from "vue";
import { testQueryPatient } from "@/api/server/yqgl/csrw.js";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import TitleShaw from "@/views/gzgl/gzgl/components/TitleShaw.vue";
import { executeData } from "@/views/yqgl/csrw/components/execute.js";

const columns = [
  { prop: "mdtrtId", label: "就诊ID" },
  { prop: "medinsName", label: "医药机构名称" },
  { prop: "medinsLv", label: "机构等级" },
  { prop: "patnName", label: "姓名" },
  { prop: "gend", label: "性别" },
  { prop: "medType", label: "医疗类别" },
  { prop: "admDate", label: "入院日期" },
  { prop: "dscgDate", label: "出院日期" },
  { prop: "feeDate", label: "结算日期" },
  { prop: "dscgMainDiseName", label: "出院诊断" },
  { prop: "curDeptName", label: "科室" },
  { prop: "operate", label: "操作", width: "100px", fixed: "right" }
];

const visitId = ref(null);
const tableRefXz = ref(null); //选择的table
const tableRefYc = ref(null); //移除的table

// 选择
const xz = async (row) => {
  tableRefYc.value.tableData.push(row);
  await xzDataIsNoShow();
  getMdtrtIds();
};
// 移除
const yc = async (row) => {
  tableRefYc.value.tableData = tableRefYc.value.tableData.filter((item) => item.mdtrtId !== row.mdtrtId);
  await getList();
  getMdtrtIds();
};

// 已经选择数据，上面table不展示
async function xzDataIsNoShow() {
  tableRefXz.value.tableData = tableRefXz.value.tableData.filter((item) => !tableRefYc.value.tableData.some((i) => i.mdtrtId === item.mdtrtId));
}
// 获取已选择 mdtrtIds
function getMdtrtIds() {
  executeData.mdtrtIds = tableRefYc.value.tableData.map((item) => item.mdtrtId);
}

// 查询table数据
async function getList(reset = false) {
  if (reset) visitId.value = null;
  await tableRefXz.value.getList({ visitId: visitId.value }, reset);
  xzDataIsNoShow();
}

onMounted(async () => {
  await getList();
  // 若有数据，则视为复制操作
  if (executeData.mdtrtIds.length !== 0) {
    await nextTick();
    let arr = tableRefXz.value.tableData.filter((item) => !executeData.mdtrtIds.some((i) => i === item.mdtrtId));
    let brr = tableRefXz.value.tableData.filter((item) => executeData.mdtrtIds.some((i) => i === item.mdtrtId));
    tableRefXz.value.tableData = arr;
    tableRefYc.value.tableData = brr;
  }
});
</script>

<style lang="" scoped></style>
