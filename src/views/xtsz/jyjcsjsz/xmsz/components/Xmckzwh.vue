<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-18 15:14:50
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-15 18:05:48
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Xmckzwh.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col">
    <!-- 顶部筛选 + 新增 -->
    <div class="flex items-center gap-2 mb-2 whitespace-nowrap">
      <span class="text-[rgba(0,0,0,.6)] text-[14px]">小组</span>
      <searchSelectVal v-model="query.groupId" placeholder="请选择" clearable :httpFn="jyzsz_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" style="width: 160px" />
      <span class="text-[rgba(0,0,0,.6)] text-[14px]">样本类型</span>
      <el-select v-model="query.sampleType" placeholder="全部样本类型" class="!w-[160px]" clearable @change="refresh(true)">
        <el-option v-for="(s, index) in dicts.sample_type" :key="index" :label="s.name" :value="s.value" />
      </el-select>
      <span class="text-[rgba(0,0,0,.6)] text-[14px]">仪器</span>
      <searchSelectVal v-model="query.instrumentId" placeholder="请选择" clearable :httpFn="yqsz_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" style="width: 160px" />
      <!-- 查询 -->
      <el-button type="primary" @click="refresh(true)">查询</el-button>
      <!-- 重置 -->
      <el-button @click="resetQuery">重置</el-button>
    </div>
    <div class="flex items-center justify-start mb-[12px] gap-2">
      <el-button type="primary" @click="openAdd({ resultType: 1 })">新增定量参考范围</el-button>
      <el-button type="primary" @click="openAdd({ resultType: 2 })">新增定性参考范围</el-button>
    </div>

    <ShowTable ref="tblRef" class="flex-1" :columns="columns" :pagination-is-show="true" :get-list-api="getListApi">
      <template #actions="{ row }">
        <el-button link type="primary" size="small" @click="openAdd(row)">编辑</el-button>
        <el-button link type="primary" size="small" @click="remove(row)">删除</el-button>
      </template>
    </ShowTable>

    <Dialog_add_xmckzwh ref="dialogRef" :selectedId="props.selectedId" @success="refresh(true)" />
    <Dialog_add_xmdxckz ref="dialogXmdxRef" :selectedId="props.selectedId" @success="refresh(true)" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_add_xmckzwh from "./Dialog_add_xmckzwh.vue";
import { xmsz_xmckzwh_getTableList, yqsz_getTableList, jyzsz_getTableList, xmsz_xmckzwh_del } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { useFixedDicts, useDicts } from "@/hooks/useDicts";
import Dialog_add_xmdxckz from "@/views/xtsz/jyjcsjsz/xmsz/components/Dialog_add_xmdxckz.vue";
import { ElMessage, ElMessageBox } from "element-plus";
const { fixedDicts } = useFixedDicts([]);
const { dicts } = useDicts([
  "sample_type" //样本类型
]);
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});

const tblRef = ref();
const dialogRef = ref();
const dialogXmdxRef = ref();

const query = reactive({ groupId: "", sampleType: "", instrumentId: "" });

const columns = [
  { prop: "sexName", label: "性别", width: 80 },
  { prop: "ageLow", label: "年龄低值", width: 100, format: (row) => (row?.ageLow !== null && row?.ageLow !== undefined) ? `${row.ageLow} ${row.ageUnitName || ""}` : "" },
  { prop: "ageHigh", label: "年龄高值", width: 100, format: (row) => (row?.ageHigh !== null && row?.ageHigh !== undefined) ? `${row.ageHigh} ${row.ageUnitName || ""}` : "" },
  // { prop: "refLow", label: "参考低值", width: 100, format: (row) => `${row?.refLowOperator || ""} ${row?.refLow || ""}` },
  // { prop: "refHigh", label: "参考高值", width: 100, format: (row) => `${row?.refHighOperator || ""} ${row?.refHigh || ""}` },
  // { prop: "criticalLow", label: "警告低值", width: 100, format: (row) => `${row?.warnLowOperator || ""} ${row?.warnLow || ""}` },
  // { prop: "criticalLow", label: "警告高值", width: 100, format: (row) => `${row?.warnHighOperator || ""} ${row?.warnHigh || ""}` },
  // { prop: "criticalLow", label: "危急低值", width: 100, format: (row) => `${row?.criticalLowOperator || ""} ${row?.criticalLow || ""}` },
  // { prop: "criticalHigh", label: "危急高值", width: 100, format: (row) => `${row?.criticalHighOperator || ""} ${row?.criticalHigh || ""}` },
  { prop: "refValueRange", label: "参考范围", width: 100 },
  { prop: "warnValueRange", label: "警告范围", width: 100 },
  { prop: "criticalValueRange", label: "危急范围", width: 100 },
  { prop: "qualitativeRefValue", label: "定性参考值", width: 120 },
  { prop: "instrumentName", label: "仪器", minWidth: 140, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", width: 120 },
  { prop: "groupName", label: "小组", width: 120 },
  { prop: "actions", label: "操作", width: 120, fixed: "right" }
];

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;
  const keyword = "";
  const itemId = props.selectedId;
  const groupId = query.groupId;
  const sampleType = query.sampleType;
  const instrumentId = query.instrumentId;
  const res = await xmsz_xmckzwh_getTableList({ pageNum, pageSize, keyword, itemId, groupId, sampleType, instrumentId });
  return res;
};

const refresh = (reset = false) => tblRef.value?.getList({ ...query }, reset);
const openAdd = (row) => {
  // 1 定量 2 定性
  if (row.resultType == 1) {
    dialogRef.value?.open(row);
  }
  if (row.resultType == 2) {
    dialogXmdxRef.value?.open(row);
  }
};
const remove = (row) => {
  // 添加二次弹窗
  ElMessageBox.confirm("确认删除吗？", "删除", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    xmsz_xmckzwh_del({
      ids: [row.id]
    }).then((res) => {
      if (res.code == 200) {
        ElMessage.success("删除成功");
        refresh(true);
      }
    });
  });
};
const resetQuery = () => {
  query.groupId = "";
  query.sampleType = "";
  query.instrumentId = "";
  refresh(true);
};

watch(
  () => props.selectedId,
  (v) => {
    if (v) {
      refresh(true);
    }
  }
);
onMounted(async () => {
  refresh(true);
});
</script>

<style scoped></style>
